<?php

namespace App\Http\Controllers;

use App\Services\GoogleFormsService;
use App\Services\ResearchSettings;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Validation\Rule;
use RuntimeException;

class GoogleSurveyController extends Controller
{
    public function home(ResearchSettings $settings)
    {
        $surveyTitles = [];
        foreach ($settings->assignments() as $assignment) {
            if ($assignment['active'] ?? false) {
                $surveyTitles[$assignment['school']][$assignment['group']] ??= trim($assignment['form_title'] ?? '');
            }
        }

        return view('portal.google_home', [
            'surveyTitles' => $surveyTitles,
            'research' => $settings->research(),
            'schools' => $settings->schools(),
            'groups' => config('research.groups'),
            'syncEnabled' => config('research.google_sync_enabled'),
        ]);
    }

    public function start(Request $request, ResearchSettings $settings)
    {
        $data = $request->validate([
            'school' => ['required', Rule::in(array_column($settings->schools(), 'code'))],
            'group' => ['required', Rule::in(array_keys(config('research.groups')))],
        ], [
            'school.required' => 'Vui lòng chọn trường tham gia.',
            'school.in' => 'Trường đã chọn không còn trong danh sách.',
            'group.required' => 'Vui lòng chọn nhóm đối tượng tham gia.',
            'group.in' => 'Nhóm đã chọn không còn trong danh sách.',
        ]);

        if (! $settings->assignment($data['school'], $data['group'])) {
            return back()->withInput()->withErrors([
                'group' => 'Trường và nhóm này chưa được gán phiếu khảo sát đang hoạt động.',
            ]);
        }

        return redirect()->route('survey.show', $data);
    }

    public function show(Request $request, ResearchSettings $settings)
    {
        $schoolCode = (string) $request->query('school');
        $group = (string) $request->query('group');
        $school = $settings->school($schoolCode);
        $assignment = $settings->assignment($schoolCode, $group);

        abort_unless($school && $assignment && isset(config('research.groups')[$group]), 404);
        abort_unless(config('research.google_sync_enabled'), 503);

        return view('survey.google', [
            'research' => $settings->research(),
            'school' => $school,
            'group' => $group,
            'groupName' => config('research.groups')[$group],
            'assignment' => $assignment,
            'questions' => array_values($assignment['questions'] ?? []),
        ]);
    }

    public function submit(
        Request $request,
        ResearchSettings $settings,
        GoogleFormsService $forms
    ) {
        $school = (string) $request->input('school');
        $group = (string) $request->input('group');
        $assignment = $settings->assignment($school, $group);

        if ($assignment && ! empty($assignment['questions'])) {
            return $this->submitImported($request, $settings, $forms, $assignment);
        }

        $data = $request->validate([
            'school' => ['required', Rule::in(array_column($settings->schools(), 'code'))],
            'group' => ['required', Rule::in(array_keys(config('research.groups')))],
            'consent' => ['accepted'],
            'use' => ['required', Rule::in(['yes', 'no'])],
            'level' => ['exclude_unless:use,yes', 'required', Rule::in(['1', '2', '3', '4', '5'])],
            'total' => ['required', 'integer', 'min:0', 'max:100'],
            'digital' => ['exclude_unless:use,yes', 'required', 'integer', 'min:0', 'max:100', 'lte:total'],
            'note' => ['nullable', 'string', 'max:1000'],
        ], [
            'consent.accepted' => 'Bạn cần xác nhận đồng ý trước khi gửi khảo sát.',
            'use.required' => 'Vui lòng chọn một phương án.',
            'use.in' => 'Phương án đã chọn không còn hợp lệ.',
            'level.required' => 'Vui lòng chọn mức độ.',
            'level.in' => 'Mức độ đã chọn không còn hợp lệ.',
            'total.required' => 'Vui lòng nhập tổng số buổi.',
            'digital.required' => 'Vui lòng nhập số buổi sử dụng công cụ số.',
            'total.integer' => 'Vui lòng nhập số nguyên.',
            'digital.integer' => 'Vui lòng nhập số nguyên.',
            'total.min' => 'Tổng số buổi phải từ 0 đến 100.',
            'total.max' => 'Tổng số buổi phải từ 0 đến 100.',
            'digital.min' => 'Số buổi phải từ 0 đến 100.',
            'digital.max' => 'Số buổi phải từ 0 đến 100.',
            'digital.lte' => 'Số buổi sử dụng công cụ số không được lớn hơn tổng số buổi.',
            'note.max' => 'Góp ý tối đa 1.000 ký tự.',
        ]);

        $assignment = $settings->assignment($data['school'], $data['group']);
        abort_unless($assignment, 404);

        try {
            $forms->submit($assignment, [
                'school' => $data['school'],
                'group' => $data['group'],
                'use' => $data['use'],
                'level' => $data['use'] === 'yes' ? $data['level'] : null,
                'total' => $data['total'],
                'digital' => $data['use'] === 'yes' ? $data['digital'] : null,
                'note' => $data['note'] ?? null,
            ]);
        } catch (RuntimeException $exception) {
            return redirect()->route('survey.show', ['school'=>$data['school'], 'group'=>$data['group']])
                ->withInput(Arr::except($data, ['consent']))
                ->withErrors(['submit' => $exception->getMessage()]);
        }

        $request->session()->flash('survey_completed', true);
        return redirect()->route('survey.thanks');
    }

    public function thanks(Request $request)
    {
        if (! $request->session()->pull('survey_completed', false)) {
            return redirect()->route('home');
        }

        return view('survey.thanks');
    }

    private function submitImported(
        Request $request,
        ResearchSettings $settings,
        GoogleFormsService $forms,
        array $assignment
    ) {
        $rules = [
            'school' => ['required', Rule::in(array_column($settings->schools(), 'code'))],
            'group' => ['required', Rule::in(array_keys(config('research.groups')))],
            'consent' => ['accepted'],
            'answer' => ['nullable', 'array'],
        ];

        foreach ($assignment['questions'] as $question) {
            $id = (string) $question['id'];
            $key = 'answer.'.$id;
            $required = (bool) ($question['required'] ?? false);
            $options = array_column($question['options'] ?? [], 'value');

            $rules[$key] = match ($question['type']) {
                'checkbox' => [$required ? 'required' : 'nullable', 'array', 'max:20'],
                'radio', 'dropdown', 'scale' => [$required ? 'required' : 'nullable', 'string', Rule::in($options)],
                'paragraph' => [$required ? 'required' : 'nullable', 'string', 'max:5000'],
                default => [$required ? 'required' : 'nullable', 'string', 'max:1000'],
            };

            if ($question['type'] === 'checkbox') {
                $rules[$key.'.*'] = ['string', Rule::in($options)];
            }
        }

        $data = $request->validate($rules, [
            'consent.accepted' => 'Bạn cần xác nhận đồng ý trước khi gửi khảo sát.',
            'answer.*.required' => 'Vui lòng trả lời đầy đủ các câu hỏi bắt buộc.',
            'answer.*.in' => 'Phương án đã chọn không còn hợp lệ.',
            'answer.*.*.in' => 'Một trong các phương án đã chọn không còn hợp lệ.',
            'answer.*.max' => 'Câu trả lời vượt quá độ dài hoặc số lựa chọn cho phép.',
        ]);

        try {
            $forms->submitImported(
                $assignment,
                $data['school'],
                $data['group'],
                $data['answer'] ?? []
            );
        } catch (RuntimeException $exception) {
            return redirect()->route('survey.show', ['school'=>$data['school'], 'group'=>$data['group']])
                ->withInput(['answer' => $data['answer'] ?? []])->withErrors(['submit' => $exception->getMessage()]);
        }

        $request->session()->flash('survey_completed', true);
        return redirect()->route('survey.thanks');
    }
}

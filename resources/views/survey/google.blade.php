@extends('participant_layout')
@section('title', 'Phiếu khảo sát')
@section('header-actions')
    <a href="{{ route('home') }}#lien-he">Hỗ trợ</a>
@endsection
@section('content')
@php
    $imported = $questions !== [];
    $sampleQuestions = [
        ['id'=>'use','type'=>'radio','title'=>'Trong tình huống khảo sát, bạn đã sử dụng công cụ số trong hoạt động dạy hoặc học chưa?','required'=>true,'options'=>[['value'=>'yes','label'=>'Đã sử dụng'],['value'=>'no','label'=>'Chưa sử dụng']]],
        ['id'=>'level','type'=>'dropdown','title'=>'Mức độ thuận tiện khi sử dụng công cụ số','required'=>true,'branch'=>'yes','options'=>[['value'=>'1','label'=>'1 - Rất thấp'],['value'=>'2','label'=>'2 - Thấp'],['value'=>'3','label'=>'3 - Trung bình'],['value'=>'4','label'=>'4 - Cao'],['value'=>'5','label'=>'5 - Rất cao']]],
        ['id'=>'total','type'=>'number','title'=>'Tổng số buổi trong phạm vi trả lời','required'=>true],
        ['id'=>'digital','type'=>'number','title'=>'Số buổi có sử dụng công cụ số','required'=>true,'branch'=>'yes','description'=>'Giá trị không được lớn hơn tổng số buổi.'],
        ['id'=>'note','type'=>'paragraph','title'=>'Góp ý thêm','required'=>false,'description'=>'Không nhập thông tin nhận dạng cá nhân.'],
    ];
    $sections = array_chunk($imported ? $questions : $sampleQuestions, 3, true);
@endphp
<div class="shell survey-shell">
    <a class="text-link return-link" href="{{ route('home') }}#start">← Đổi trường hoặc nhóm</a>
    <header class="survey-header">
        <p class="eyebrow">Phiếu khảo sát</p>
        <h1>{{ $research['title'] }}</h1>
        <div class="survey-meta"><span>{{ $school['name'] }}</span><span>{{ $groupName }}</span></div>
    </header>

    <form method="POST" action="{{ route('survey.submit') }}" id="survey-form" data-survey @if($errors->any()) data-returned @endif>
        @csrf
        <input type="hidden" name="school" value="{{ $school['code'] }}">
        <input type="hidden" name="group" value="{{ $group }}">
        <div class="survey-progress" data-progress hidden>
            <div class="progress-top">
                <span aria-live="polite" data-progress-text></span>
                <span class="progress-garden">
                    <svg class="progress-sprout-svg" data-progress-sprout viewBox="0 0 32 32" fill="none" aria-hidden="true">
                        <ellipse cx="16" cy="27" rx="9" ry="2.6" fill="#d8e7d3"/>
                        <path class="ps-stem" d="M16 26 V 13" stroke="#2c6b48" stroke-width="2.4" stroke-linecap="round"/>
                        <path class="ps-leaf-l" d="M16 20 C 10 19, 8 14, 11 12 C 14 12, 16 16, 16 20 Z" fill="#63a858"/>
                        <path class="ps-leaf-r" d="M16 18 C 22 17, 24 12, 21 10 C 18 10, 16 14, 16 18 Z" fill="#9bd36a"/>
                        <g class="ps-flower">
                            <circle cx="16" cy="8.5" r="2.6" fill="#ffd166"/>
                            <circle cx="13.4" cy="10.2" r="2.2" fill="#fff3b0"/>
                            <circle cx="18.6" cy="10.2" r="2.2" fill="#fff3b0"/>
                            <circle cx="14.4" cy="6.6" r="2.2" fill="#ffd6e0"/>
                            <circle cx="17.6" cy="6.6" r="2.2" fill="#ffd6e0"/>
                            <circle cx="16" cy="9" r="1.9" fill="#f79d42"/>
                        </g>
                    </svg>
                    <span class="progress-percent" data-progress-percent></span>
                </span>
            </div>
            <progress aria-label="Tiến độ điền phiếu"></progress>
            <div class="progress-foot">
                <div class="section-meter" data-section-meter hidden>
                    <span data-section-count></span><span class="answer-dots" aria-hidden="true"></span>
                </div>
                <span class="progress-cheer" data-progress-cheer></span>
            </div>
        </div>
        @if($errors->has('submit') || $errors->has('answer'))
            <div class="notice is-error" data-server-error role="alert" tabindex="-1">
                <strong>Chưa gửi được câu trả lời.</strong>
                <p>{{ $errors->first('submit') ?: $errors->first('answer') }}</p>
                <p>Kiểm tra nội dung và xác nhận đồng ý tham gia trước khi thử gửi lại.</p>
            </div>
        @endif
        <div class="notice is-error" data-network-error role="alert" tabindex="-1" hidden>
            <strong>Thiết bị đang mất kết nối.</strong> Câu trả lời vẫn còn trên trang này. Khi có mạng, hãy chọn Gửi lại.
        </div>

        <section class="panel step-panel" data-step data-title="Đồng ý tham gia">
            <h2 tabindex="-1">Đồng ý tham gia</h2>
            <p class="research-copy">{{ $research['consent'] }}</p>
            <p>Bạn có thể bỏ qua câu tùy chọn hoặc dừng khảo sát trước khi gửi. Câu trả lời được chuyển đến Google Forms khi bạn chọn gửi.</p>
            <p>Nếu có câu hỏi, hãy liên hệ {{ $research['contact_name'] }} qua <a class="text-link" href="mailto:{{ $research['contact_email'] }}">{{ $research['contact_email'] }}</a>.</p>
            <div class="consent-control" data-question>
                <label class="choice">
                    <input type="checkbox" name="consent" value="1" required aria-describedby="consent-error" @if($errors->has('consent')) aria-invalid="true" @endif>
                    <span>Tôi đã đọc thông tin nghiên cứu và đồng ý gửi câu trả lời đến Google Forms.</span>
                </label>
                @include('partials.participant_error', ['field'=>'consent', 'errorId'=>'consent-error'])
            </div>
        </section>

        @foreach($sections as $page => $section)
            <section class="step-panel question-step" data-step data-title="Phần {{ $page + 1 }}">
                <header class="section-heading">
                    <h2 tabindex="-1">{{ $page === 0 && !empty($assignment['form_title']) ? $assignment['form_title'] : 'Câu hỏi khảo sát' }}</h2>
                    @if($page === 0 && !empty($assignment['form_description']))<p class="research-copy">{{ $assignment['form_description'] }}</p>@endif
                    @if($page === 0 && !$imported)<p class="notice">Phiếu đang hiển thị bộ câu hỏi mẫu của hệ thống.</p>@endif
                    <p>Bạn có thể bỏ qua câu có nhãn « Tùy chọn ».</p>
                </header>
                @foreach($section as $index => $question)
                    @include('partials.participant_question', compact('question', 'index', 'imported'))
                @endforeach
            </section>
        @endforeach

        <section class="panel step-panel" data-step data-review data-title="Kiểm tra và gửi" hidden>
            <h2 tabindex="-1">Kiểm tra trước khi gửi</h2>
            <p>Bạn có thể quay lại để sửa bất kỳ câu nào trước khi gửi.</p>
            <div class="review-list" data-review-list></div>
        </section>

        <div class="survey-actions">
            <button type="button" class="button secondary" data-back hidden>← Quay lại</button>
            <button type="button" class="button" data-next hidden><span data-next-label>Tiếp tục</span> <span aria-hidden="true">→</span></button>
            <button type="submit" class="button" data-send>Gửi câu trả lời <span aria-hidden="true">→</span></button>
        </div>
        <p class="submit-status" data-submit-status role="status"></p>
    </form>
</div>
@endsection
@push('scripts')
<script src="{{ asset('js/participant.js') }}" defer></script>
@endpush

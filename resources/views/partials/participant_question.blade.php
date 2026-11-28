@php
    $name = $imported ? 'answer['.$question['id'].']' : $question['id'];
    $field = $imported ? 'answer.'.$question['id'] : $question['id'];
    $id = 'question-'.($index + 1);
    $type = $question['type'];
    $required = $question['required'] ?? false;
    $branch = $question['branch'] ?? null;
    $hasError = $errors->has($field) || $errors->has($field.'.*');
    $value = old($field);
    $hint = $id.'-hint '.$id.'-error';
@endphp
<fieldset class="panel question" data-question @if($required) data-required @endif @if($branch) data-when-use="{{ $branch }}" @endif aria-describedby="{{ $hint }}">
    <legend><span class="question-order">{{ str_pad((string) ($index + 1), 2, '0', STR_PAD_LEFT) }}</span><span class="question-title" data-question-title>{{ $question['title'] }}</span></legend>
    <p id="{{ $id }}-hint" class="question-hint"><span class="requirement">{{ $required ? 'Bắt buộc' : 'Tùy chọn' }}</span>@if(!empty($question['description']))<span>{{ $question['description'] }}</span>@endif</p>
    @if(in_array($type, ['radio', 'checkbox', 'scale'], true))
        @if($type === 'scale' && (!empty($question['low_label']) || !empty($question['high_label'])))
            <div class="scale-labels"><span>{{ $question['low_label'] ?? '' }}</span><span>{{ $question['high_label'] ?? '' }}</span></div>
        @endif
        <div class="choices {{ $type === 'scale' ? 'scale-options' : '' }}">
            @foreach($question['options'] as $option)
                @php($multiple = $type === 'checkbox')
                <label class="choice">
                    <input type="{{ $multiple ? 'checkbox' : 'radio' }}" name="{{ $name }}{{ $multiple ? '[]' : '' }}" value="{{ $option['value'] }}"
                        @checked(in_array($option['value'], (array) $value, true))
                        @required($required && !$multiple)
                        aria-describedby="{{ $hint }}" @if($hasError) aria-invalid="true" @endif>
                    <span>{{ $option['label'] }}</span>
                </label>
            @endforeach
        </div>
    @elseif($type === 'dropdown')
        <select name="{{ $name }}" id="{{ $imported ? $id : $name }}" aria-label="{{ $question['title'] }}" aria-describedby="{{ $hint }}" @required($required && !$branch) @if($hasError) aria-invalid="true" @endif>
            <option value="">Chọn câu trả lời</option>
            @foreach($question['options'] as $option)
                <option value="{{ $option['value'] }}" @selected($value === $option['value'])>{{ $option['label'] }}</option>
            @endforeach
        </select>
    @elseif($type === 'paragraph')
        <textarea name="{{ $name }}" id="{{ $imported ? $id : $name }}" rows="4" maxlength="{{ $imported ? 5000 : 1000 }}" aria-label="{{ $question['title'] }}" aria-describedby="{{ $hint }}" @required($required) @if($hasError) aria-invalid="true" @endif>{{ is_scalar($value) ? $value : '' }}</textarea>
    @else
        <input type="{{ $type === 'number' ? 'number' : 'text' }}" name="{{ $name }}" id="{{ $imported ? $id : $name }}" value="{{ is_scalar($value) ? $value : '' }}" aria-label="{{ $question['title'] }}" aria-describedby="{{ $hint }}"
            @if($type === 'number') min="0" max="100" step="1" inputmode="numeric" @else maxlength="1000" @endif
            @required($required && !$branch) @if($hasError) aria-invalid="true" @endif>
    @endif
    @include('partials.participant_error', ['field'=>$field, 'errorId'=>$id.'-error'])
</fieldset>

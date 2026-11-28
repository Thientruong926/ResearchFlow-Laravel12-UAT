@php($message = $errors->first($field) ?: $errors->first($field.'.*'))
<p id="{{ $errorId }}" class="field-error" data-field-error @unless($message) hidden @endunless>{{ $message }}</p>

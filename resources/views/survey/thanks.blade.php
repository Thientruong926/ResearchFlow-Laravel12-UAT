@extends('participant_layout')
@section('title', 'Khảo sát đã hoàn tất')
@section('content')
<div class="shell outcome-shell">
    <section class="panel outcome">
        <span class="outcome-mark" aria-hidden="true"><svg width="32" height="32" viewBox="0 0 32 32"><path class="outcome-check" d="m4 17 8 8 16-18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle class="check-tracer" r="2.8" fill="currentColor" cx="28" cy="7"/></svg></span>
        <p class="eyebrow">Khảo sát đã hoàn tất</p>
        <h1>Cảm ơn bạn đã hoàn thành khảo <span class="thanks-last-word">sát<span class="thanks-period">.</span></span></h1>
        <p>Câu trả lời của bạn đã được gửi đến Google Forms. Bạn có thể đóng trang này hoặc trở về trang giới thiệu.</p>
        <a class="button" href="{{ route('home') }}">Trở về trang giới thiệu <span aria-hidden="true">→</span></a>
    </section>
</div>
@endsection

@push('scripts')
<script src="{{ asset('js/thanks-motion.js') }}" defer></script>
@endpush
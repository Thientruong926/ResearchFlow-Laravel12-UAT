@extends('participant_layout')
@section('title', 'Khảo sát đã hoàn tất')
@section('content')
<div class="shell outcome-shell">
    <section class="panel outcome">
        <span class="outcome-mark" aria-hidden="true">✓</span>
        <p class="eyebrow">Khảo sát đã hoàn tất</p>
        <h1>Cảm ơn bạn đã hoàn thành khảo sát</h1>
        <p>Câu trả lời của bạn đã được gửi đến Google Forms. Bạn có thể đóng trang này hoặc trở về trang giới thiệu.</p>
        <a class="button" href="{{ route('home') }}">Trở về trang giới thiệu <span aria-hidden="true">→</span></a>
    </section>
</div>
@endsection

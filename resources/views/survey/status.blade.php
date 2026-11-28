@extends('participant_layout')
@section('title', $heading)
@section('content')
<div class="shell outcome-shell">
    <section class="panel outcome">
        <span class="outcome-mark is-notice" aria-hidden="true">!</span>
        <h1>{{ $heading }}</h1>
        <p>{{ $detail }}</p>
        <a class="button" href="{{ route('home') }}">Trở về trang giới thiệu <span aria-hidden="true">→</span></a>
        <a class="text-link" href="{{ route('home') }}#lien-he">Liên hệ nhóm nghiên cứu</a>
    </section>
</div>
@endsection

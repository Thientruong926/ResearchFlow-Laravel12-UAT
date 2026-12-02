@extends('participant_layout')
@section('title', $research['title'])
@section('header-actions')
    <a href="#nghien-cuu">Nghiên cứu</a>
    <a href="#lien-he">Hỗ trợ</a>
    <a class="desktop-nav" href="{{ route('login') }}">Quản lý</a>
@endsection
@section('footer-actions')
    <a class="text-link mobile-admin" href="{{ route('login') }}">Quản lý</a>
@endsection
@section('content')
<div class="shell home-shell">
    <section class="hero" aria-labelledby="research-title">
        <div class="hero-copy">
            <p class="eyebrow"><span></span>Cổng khảo sát nghiên cứu</p>
            <h1 id="research-title">{{ $research['title'] }}</h1>
            <p class="hero-lead">Chia sẻ trải nghiệm của bạn để nhóm nghiên cứu hiểu rõ hơn thực tế ứng dụng công nghệ số trong dạy và học.</p>
            <div class="actions">
                <a class="button" href="#start">Bắt đầu khảo sát <span aria-hidden="true">↗</span></a>
                <a class="text-link" href="#nghien-cuu">Đọc thông tin nghiên cứu</a>
            </div>
        </div>
        <div class="hero-art" aria-hidden="true">
            <div class="art-orbit"></div><div class="art-orbit inner"></div>
            <div class="art-paper">
                <div class="art-cap"><span></span><span></span><span></span></div>
                <div class="art-heading"></div>
                <div class="art-item"><i></i><b></b></div>
                <div class="art-item art-selected"><i></i><b></b></div>
                <div class="art-item"><i></i><b></b></div>
                <div class="art-bottom"></div>
            </div>
            <div class="art-accent"></div>
        </div>
        @include('partials.flow_lab')
    </section>

    <div class="home-grid">
        <section class="panel research-info" id="nghien-cuu" aria-labelledby="research-info-title">
            <p class="eyebrow">Thông tin nghiên cứu</p>
            <h2 id="research-info-title">Về khảo sát này</h2>
            <p class="research-copy">{{ $research['introduction'] }}</p>
            <hr>
            <h3>Trước khi tham gia</h3>
            <p class="research-copy">{{ $research['consent'] }}</p>
            <p>Câu hỏi tùy chọn có thể bỏ qua. Bạn có thể dừng trước khi gửi. Nếu cần hỗ trợ sau khi gửi, hãy liên hệ nhóm nghiên cứu.</p>
            <p>Câu trả lời được chuyển đến Google Forms khi bạn chọn gửi.</p>
        </section>

        <section class="panel start-panel" id="start" tabindex="-1" aria-labelledby="start-title">
            <p class="eyebrow">Chọn phiếu khảo sát</p>
            <h2 id="start-title">Bạn tham gia với vai trò nào?</h2>
            <p>Chọn trường và nhóm để mở phiếu phù hợp. Bạn sẽ đọc thông tin đồng ý tham gia trước khi trả lời.</p>
            @unless($syncEnabled)
                <aside class="notice" role="status"><strong>Tạm chưa nhận phản hồi.</strong> Bạn có thể đọc thông tin nghiên cứu. Nếu cần hỗ trợ, hãy liên hệ nhóm nghiên cứu.</aside>
            @endunless
            <form method="POST" action="{{ route('survey.start') }}" @if($errors->any()) data-start-errors @endif>
                @csrf
                <label class="control-label" for="school">Trường tham gia</label>
                <select name="school" id="school" required aria-describedby="school-error" @if($errors->has('school')) aria-invalid="true" @endif>
                    <option value="">Chọn trường</option>
                    @foreach($schools as $school)
                        <option data-surveys="{{ json_encode((object) ($surveyTitles[$school['code']] ?? []), JSON_UNESCAPED_UNICODE) }}" value="{{ $school['code'] }}" @selected(old('school') === $school['code'])>{{ $school['name'] }}</option>
                    @endforeach
                </select>
                @include('partials.participant_error', ['field'=>'school', 'errorId'=>'school-error'])
                <fieldset class="group-select" aria-describedby="group-error">
                    <legend class="control-label">Nhóm đối tượng tham gia</legend>
                    <div class="choices">
                        @foreach($groups as $code => $name)
                            <label class="choice"><input type="radio" name="group" value="{{ $code }}" required @checked(old('group') === $code) @if($errors->has('group')) aria-invalid="true" @endif><span>{{ $name }}</span></label>
                        @endforeach
                    </div>
                    @include('partials.participant_error', ['field'=>'group', 'errorId'=>'group-error'])
                </fieldset>
                <div class="survey-ticket" data-ticket hidden>
                    <span class="ticket-glyph" aria-hidden="true">↗</span>
                    <div role="status"><strong data-ticket-title></strong><p data-ticket-meta></p></div>
                </div>
                <button class="button" type="submit">Tiếp tục đến phiếu khảo sát <span aria-hidden="true">→</span></button>
            </form>
        </section>
    </div>
    <section id="lien-he" class="support-strip" aria-labelledby="help-title">
        <div><h2 id="help-title">Bạn cần hỗ trợ?</h2><p>{{ $research['contact_name'] }}</p></div>
        <div class="support-details">
            <a class="text-link" href="mailto:{{ $research['contact_email'] }}">{{ $research['contact_email'] }}</a>
            @if(!empty($research['contact_phone']))<span>{{ $research['contact_phone'] }}</span>@endif
            @if(!empty($research['contact_address']))<span>{{ $research['contact_address'] }}</span>@endif
        </div>
    </section>
</div>
@if($errors->any())<script src="{{ asset('js/participant.js') }}" defer></script>@endif
@endsection

@push('scripts')
<script src="{{ asset('js/home-motion.js') }}" defer></script>
@endpush

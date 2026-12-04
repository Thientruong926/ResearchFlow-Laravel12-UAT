@extends('participant_layout')
@section('title', 'Khảo sát đã hoàn tất')
@section('content')
<link rel="stylesheet" href="{{ asset('css/survey-thanks.css') }}">

<div class="shell rf-thanks">
    <section class="rf-thanks__card" aria-labelledby="rf-thanks-title">
        <div class="rf-thanks__art">
            <input class="rf-thanks__motion-toggle" id="rf-thanks-pause" type="checkbox" aria-label="Tạm dừng chuyển động minh họa">
            <label class="rf-thanks__motion-control" for="rf-thanks-pause" title="Tạm dừng hoặc tiếp tục chuyển động minh họa">
                <svg class="rf-thanks__pause-icon" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
                    <path d="M7 5v10m6-10v10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
                <svg class="rf-thanks__play-icon" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
                    <path d="m7 5 8 5-8 5Z" fill="currentColor"/>
                </svg>
            </label>
            <svg class="rf-thanks__illustration" viewBox="0 0 360 320" width="360" height="320" aria-hidden="true" focusable="false">
                <defs>
                    <linearGradient id="rf-thanks-paper" x2="100%" y2="100%">
                        <stop stop-color="#fffef7"/>
                        <stop offset="1" stop-color="#eaf2e1"/>
                    </linearGradient>
                    <linearGradient id="rf-thanks-backing" x2="100%" y2="100%">
                        <stop stop-color="#c5d8b6"/>
                        <stop offset="1" stop-color="#82a485"/>
                    </linearGradient>
                    <linearGradient id="rf-thanks-seal" x2="100%" y2="100%">
                        <stop stop-color="#eff8c9"/>
                        <stop offset="1" stop-color="#b6d575"/>
                    </linearGradient>
                </defs>

                <g class="rf-thanks__orbit" fill="none">
                    <g class="rf-thanks__orbit-track rf-thanks__loop">
                        <circle cx="180" cy="153" r="127" stroke="#b0caa2" opacity=".25"/>
                        <circle cx="180" cy="153" r="111" stroke="#bad1ad" opacity=".24" stroke-dasharray="1 5"/>
                        <path d="M59 115a127 127 0 0 1 76-81m164 163a127 127 0 0 1-76 76" stroke="#deefae" stroke-width="1.5" stroke-linecap="round" opacity=".48"/>
                    </g>
                </g>

                <g class="rf-thanks__sheet">
                    <ellipse class="rf-thanks__shadow rf-thanks__loop" cx="175" cy="267" rx="80" ry="10" fill="#0b2b20" opacity=".42"/>
                    <g class="rf-thanks__paper-back rf-thanks__loop">
                        <g transform="rotate(12 187 159)">
                            <rect x="131" y="68" width="129" height="180" rx="15" fill="#163d2e"/>
                            <rect x="127" y="62" width="129" height="180" rx="15" fill="url(#rf-thanks-backing)" stroke="#ceddbf" stroke-opacity=".55"/>
                            <path d="M145 82h91m-91 9h63m37 14v52" fill="none" stroke="#668b70" stroke-linecap="round" opacity=".7"/>
                        </g>
                    </g>

                    <g class="rf-thanks__paper-front rf-thanks__loop">
                        <g transform="rotate(-9 176 151)">
                            <rect x="108" y="61" width="138" height="189" rx="15" fill="#153c2c" opacity=".78"/>
                            <rect x="104" y="54" width="138" height="189" rx="15" fill="url(#rf-thanks-paper)" stroke="#d9e7d3"/>
                            <path d="M121 76h5m5 0h5m5 0h5" fill="none" stroke="#83a388" stroke-width="3" stroke-linecap="round"/>
                            <path d="M122 92h62" fill="none" stroke="#245640" stroke-width="6" stroke-linecap="round"/>
                            <path d="M121 104h87" fill="none" stroke="#afc2ae" stroke-width="2" stroke-linecap="round"/>

                            <rect x="119" y="117" width="108" height="22" rx="6" fill="#eaf0e5"/>
                            <rect x="119" y="146" width="108" height="22" rx="6" fill="#e1edc6" stroke="#c6d9aa"/>
                            <rect x="119" y="175" width="108" height="22" rx="6" fill="#eaf0e5"/>
                            <g fill="none" stroke-width="1.5">
                                <circle cx="131" cy="128" r="4.5" stroke="#809987"/>
                                <circle cx="131" cy="157" r="4.5" stroke="#315b44"/>
                                <circle cx="131" cy="186" r="4.5" stroke="#809987"/>
                            </g>
                            <circle cx="131" cy="157" r="2" fill="#315b44"/>
                            <path d="M143 128h64m-64 29h49m-49 29h58" fill="none" stroke="#88a38d" stroke-width="3" stroke-linecap="round"/>
                            <path d="M121 212h75m-75 8h43" fill="none" stroke="#bccbb9" stroke-width="2" stroke-linecap="round"/>
                        </g>
                    </g>
                </g>

                <g class="rf-thanks__seal">
                    <g class="rf-thanks__seal-float rf-thanks__loop">
                        <circle cx="241" cy="225" r="40" fill="#0f3225" opacity=".58"/>
                        <circle class="rf-thanks__pulse rf-thanks__loop" cx="239" cy="218" r="44" fill="none" stroke="#e0f1af" stroke-width="1.5" opacity="0"/>
                        <circle class="rf-thanks__halo" cx="239" cy="218" r="44" fill="none" stroke="#e0f1af" stroke-width="1.5"/>
                        <circle cx="239" cy="218" r="40" fill="url(#rf-thanks-seal)" stroke="#edf6cc"/>
                        <circle cx="239" cy="218" r="33" fill="#194e39"/>
                        <circle cx="239" cy="218" r="29" fill="none" stroke="#9abd8e" stroke-opacity=".37"/>
                        <path class="rf-thanks__check" d="m224 218 10 10 20-21" pathLength="1" fill="none" stroke="#edf7c6" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
                    </g>
                </g>

                <g class="rf-thanks__spark rf-thanks__spark--left">
                    <path class="rf-thanks__star rf-thanks__loop" d="M73 119c0-8 4-12 12-12-8 0-12-4-12-12 0 8-4 12-12 12 8 0 12 4 12 12Z" fill="#e2f2b0"/>
                    <g class="rf-thanks__accents rf-thanks__loop">
                        <path d="m82 194-7 8m13-120 4-5" fill="none" stroke="#b9d0a6" stroke-width="2" stroke-linecap="round"/>
                        <circle cx="57" cy="160" r="3" fill="#cde49b"/>
                        <circle cx="95" cy="234" r="4" fill="none" stroke="#b9d0a6" stroke-width="1.5"/>
                    </g>
                </g>
                <g class="rf-thanks__spark rf-thanks__spark--top">
                    <path class="rf-thanks__star rf-thanks__loop" d="M273 89c0-11 5-16 16-16-11 0-16-5-16-16 0 11-5 16-16 16 11 0 16 5 16 16Z" fill="#e9f6bb"/>
                    <g class="rf-thanks__accents rf-thanks__loop">
                        <path d="m301 100 8-5m-66-48 3-6" fill="none" stroke="#b9d0a6" stroke-width="2" stroke-linecap="round"/>
                        <circle cx="311" cy="132" r="4" fill="none" stroke="#d5eaae" stroke-width="1.5"/>
                    </g>
                </g>
                <g class="rf-thanks__spark rf-thanks__spark--bottom">
                    <path class="rf-thanks__star rf-thanks__loop" d="M306 193c0-6 3-9 9-9-6 0-9-3-9-9 0 6-3 9-9 9 6 0 9 3 9 9Z" fill="#cbdfa8"/>
                    <g class="rf-thanks__accents rf-thanks__loop">
                        <path d="m286 252 8 4m-82 22 2 6" fill="none" stroke="#b9d0a6" stroke-width="2" stroke-linecap="round"/>
                        <circle cx="312" cy="230" r="2.5" fill="#deefae"/>
                    </g>
                </g>
            </svg>
        </div>

        <div class="rf-thanks__body">
            <div class="rf-thanks__heading">
                <p class="eyebrow rf-thanks__status">KHẢO SÁT ĐÃ HOÀN TẤT</p>
                <h1 id="rf-thanks-title">Xin chân thành cảm ơn!</h1>
            </div>
            <p class="rf-thanks__message">Cảm ơn Quý Thầy/Cô và các bạn đã dành thời gian quý báu để tham gia khảo sát. Sự chia sẻ của bạn là nguồn thông tin ý nghĩa, góp phần hỗ trợ nghiên cứu và đổi mới trong giáo dục.</p>
            <blockquote class="rf-thanks__slogan">“Mỗi ý kiến đóng góp – Một bước tiến cho tri thức.”</blockquote>
            <a class="button rf-thanks__return" href="{{ route('home') }}">Trở về trang giới thiệu <span aria-hidden="true">→</span></a>
        </div>
    </section>
</div>
@endsection

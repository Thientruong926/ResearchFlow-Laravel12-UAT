@php
    /**
     * KỊCH BẢN PHIM HOẠT HÌNH MỞ ĐẦU (5 HỒI · ~45 GIÂY)
     * Sau này khi sếp gửi nội dung chốt, bạn chỉ cần sửa text trong mảng $introConfig này.
     * - sky: 'dawn' | 'rainbow' | 'digital' | 'twilight' | 'portal'
     * - scene: 'book-dawn' | 'rainbow-garden' | 'digital-orbit' | 'puzzle-map' | 'portal-shield'
     */
    $introExcerpt = \Illuminate\Support\Str::limit(trim((string) ($research['introduction'] ?? '')), 200);
    $consentExcerpt = \Illuminate\Support\Str::limit(trim((string) ($research['consent'] ?? '')), 185);

    $introConfig = [
        'badge' => 'Phim ngắn mở đầu · ~45 giây',
        'title' => $research['title'] ?? 'Khảo sát ứng dụng công nghệ số trong dạy học',
        'tagline' => 'Một hành trình ngắn giữa mây trời, trang sách và công nghệ số — trước khi bạn bước vào phiếu khảo sát.',
        'startLabel' => 'Bắt đầu hành trình',
        'nextLabel' => 'Hồi tiếp theo',
        'enterLabel' => 'Bước vào khảo sát',
        'beats' => [
            [
                'kicker' => 'Hồi I · Bình minh tri thức',
                'chapter' => 'Bình minh',
                'sky' => 'dawn',
                'scene' => 'book-dawn',
                'heading' => 'Mọi hành trình đều mở ra từ những trang sách đầu tiên',
                'body' => 'Giữa ánh nắng sớm và những đám mây trôi, từng trang giáo án nhỏ bé đang lặng lẽ gieo mầm cho trí tò mò và niềm vui khám phá mỗi ngày.',
                'durationMs' => 8500,
            ],
            [
                'kicker' => 'Hồi II · Cầu vồng sắc màu',
                'chapter' => 'Cầu vồng',
                'sky' => 'rainbow',
                'scene' => 'rainbow-garden',
                'heading' => 'Thế giới lớp học rực rỡ như một dải cầu vồng',
                'body' => 'Mỗi tiết học sống động là nơi cảm xúc, hình ảnh, âm thanh và trí tưởng tượng hòa vào nhau — biến từng khoảnh khắc học tập thành một cuộc phiêu lưu.',
                'durationMs' => 8500,
            ],
            [
                'kicker' => 'Hồi III · Cánh cửa công nghệ số',
                'chapter' => 'Công nghệ số',
                'sky' => 'digital',
                'scene' => 'digital-orbit',
                'heading' => 'Khi trang sách kết nối cùng nhịp đập công nghệ',
                'body' => 'Công nghệ số không thay thế sự ấm áp của người dạy học — mà tiếp thêm đôi cánh để học liệu trực quan hơn, sáng tạo hơn và gần gũi hơn.',
                'durationMs' => 9000,
            ],
            [
                'kicker' => 'Hồi IV · Mảnh ghép từ bạn',
                'chapter' => 'Mảnh ghép',
                'sky' => 'twilight',
                'scene' => 'puzzle-map',
                'heading' => 'Trải nghiệm của bạn là mảnh ghép còn thiếu',
                'body' => $introExcerpt !== ''
                    ? $introExcerpt
                    : 'Những chia sẻ thực tế từ bạn sẽ giúp nhóm nghiên cứu nhìn rõ bức tranh toàn cảnh và đề xuất những giải pháp thiết thực nhất.',
                'durationMs' => 9000,
            ],
            [
                'kicker' => 'Hồi V · Sẵn sàng khởi hành',
                'chapter' => 'Nhận nhiệm vụ',
                'sky' => 'portal',
                'scene' => 'portal-shield',
                'heading' => 'Cổng khảo sát đã mở — sẵn sàng đồng hành?',
                'body' => $consentExcerpt !== ''
                    ? $consentExcerpt
                    : 'Việc tham gia hoàn toàn tự nguyện, bảo mật thông tin cá nhân và bạn có thể dừng bất cứ lúc nào trước khi gửi.',
                'stats' => [
                    ['icon' => '⏱', 'label' => 'Thời lượng', 'value' => 'Chỉ 3 – 5 phút'],
                    ['icon' => '🛡', 'label' => 'Quyền riêng tư', 'value' => 'Ẩn danh & bảo mật'],
                    ['icon' => '✨', 'label' => 'Tự do', 'value' => 'Tự nguyện · dừng lúc nào cũng được'],
                ],
                'durationMs' => 10000,
            ],
        ],
    ];
@endphp

<link rel="stylesheet" href="{{ asset('css/survey-intro.css') }}">

<div class="rf-intro" data-rf-intro data-sky="title" role="dialog" aria-modal="true" aria-labelledby="rf-intro-title" hidden>
    {{-- Canvas 60fps: Sao băng, hạt nắng, đom đóm, lấp lánh tương tác khi click --}}
    <canvas class="rf-intro__canvas" data-intro-canvas aria-hidden="true"></canvas>

    {{-- Lớp bầu trời đa tầng: Mặt trời / cực quang / cầu vồng / mây bay parallax / vòng quỹ đạo --}}
    <div class="rf-intro__world" data-intro-world aria-hidden="true">
        <div class="rf-intro__sun-glow"></div>
        <div class="rf-intro__aurora"></div>

        {{-- Cầu vồng 7 sắc vẽ dần bằng SVG --}}
        <svg class="rf-intro__sky-rainbow" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMax slice" fill="none">
            <path class="rf-rb rf-rb--1" d="M 90 520 A 510 470 0 0 1 1110 520" stroke="#ff7e7e" stroke-width="18" stroke-linecap="round"/>
            <path class="rf-rb rf-rb--2" d="M 112 520 A 488 448 0 0 1 1088 520" stroke="#ffb36b" stroke-width="18" stroke-linecap="round"/>
            <path class="rf-rb rf-rb--3" d="M 134 520 A 466 426 0 0 1 1066 520" stroke="#ffe77a" stroke-width="18" stroke-linecap="round"/>
            <path class="rf-rb rf-rb--4" d="M 156 520 A 444 404 0 0 1 1044 520" stroke="#9be382" stroke-width="18" stroke-linecap="round"/>
            <path class="rf-rb rf-rb--5" d="M 178 520 A 422 382 0 0 1 1022 520" stroke="#7dd8e8" stroke-width="18" stroke-linecap="round"/>
            <path class="rf-rb rf-rb--6" d="M 200 520 A 400 360 0 0 1 1000 520" stroke="#8ea4ff" stroke-width="18" stroke-linecap="round"/>
            <path class="rf-rb rf-rb--7" d="M 222 520 A 378 338 0 0 1 978 520" stroke="#c89eff" stroke-width="18" stroke-linecap="round"/>
        </svg>

        {{-- Vòng quỹ đạo kính trong suốt xoay chậm --}}
        <svg class="rf-intro__orbits" viewBox="0 0 500 500" fill="none">
            <g class="rf-intro__orbit-ring">
                <circle cx="250" cy="250" r="220" stroke="#fffef7" stroke-opacity=".18" stroke-width="1.2"/>
                <path d="M62 138a220 220 0 0 1 142-104" stroke="#deefae" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>
                <circle cx="470" cy="250" r="5" fill="#fff6b8"/>
            </g>
            <g class="rf-intro__orbit-ring rf-intro__orbit-ring--reverse">
                <circle cx="250" cy="250" r="168" stroke="#deefae" stroke-opacity=".22" stroke-dasharray="3 10" stroke-width="1.4"/>
                <circle cx="250" cy="82" r="4.5" fill="#9cf0d0" opacity=".85"/>
                <circle cx="250" cy="418" r="3.5" fill="#ffd9a8" opacity=".8"/>
            </g>
            <g class="rf-intro__orbit-ring rf-intro__orbit-ring--slow">
                <circle cx="250" cy="250" r="115" stroke="#ffffff" stroke-opacity=".14" stroke-width="1"/>
            </g>
        </svg>

        {{-- Mây bay 3 lớp chiều sâu --}}
        <div class="rf-intro__clouds">
            <svg class="rf-cloud rf-cloud--1" viewBox="0 0 260 95" fill="none">
                <path d="M40 78h180c20 0 34-12 34-27 0-14-12-25-27-27-6-15-22-24-41-24-18 0-34 9-42 22-5-3-11-5-18-5-17 0-31 12-33 27-16 2-28 13-28 27 0 4 1 7 15 7Z" fill="currentColor"/>
            </svg>
            <svg class="rf-cloud rf-cloud--2" viewBox="0 0 260 95" fill="none">
                <path d="M36 80h188c18 0 30-11 30-24 0-13-11-23-25-24-7-17-24-28-44-28-21 0-39 12-46 28-6-3-13-5-20-5-18 0-33 13-35 29-14 2-24 11-24 24Z" fill="currentColor"/>
            </svg>
            <svg class="rf-cloud rf-cloud--3" viewBox="0 0 260 95" fill="none">
                <path d="M24 78h204c16 0 28-10 28-23 0-12-10-22-23-23-5-16-20-26-38-26-17 0-31 9-38 22-6-4-14-6-22-6-19 0-35 13-37 30-14 2-24 12-24 26Z" fill="currentColor"/>
            </svg>
            <svg class="rf-cloud rf-cloud--4" viewBox="0 0 260 95" fill="none">
                <path d="M40 78h180c20 0 34-12 34-27 0-14-12-25-27-27-6-15-22-24-41-24-18 0-34 9-42 22-5-3-11-5-18-5-17 0-31 12-33 27-16 2-28 13-28 27Z" fill="currentColor"/>
            </svg>
        </div>

        {{-- Đồi xanh mờ phía chân trời --}}
        <svg class="rf-intro__hills" viewBox="0 0 1440 220" preserveAspectRatio="none" fill="none">
            <path class="rf-hill rf-hill--back" d="M0 155 Q 240 65 520 130 T 1040 115 T 1440 145 L 1440 220 L 0 220 Z"/>
            <path class="rf-hill rf-hill--front" d="M0 175 Q 320 105 680 165 T 1440 145 L 1440 220 L 0 220 Z"/>
        </svg>
    </div>

    {{-- Viền điện ảnh Letterbox (hiện khi vào phim) --}}
    <div class="rf-intro__letterbox rf-intro__letterbox--top" aria-hidden="true"></div>
    <div class="rf-intro__letterbox rf-intro__letterbox--bottom" aria-hidden="true"></div>

    {{-- Hiệu ứng sóng sáng khi bấm Bắt đầu --}}
    <div class="rf-intro__ripple" data-intro-ripple aria-hidden="true"></div>

    {{-- Thanh điều khiển trên cùng --}}
    <div class="rf-intro__topbar">
        <span class="rf-intro__brand">
            <span class="rf-intro__brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>
            ResearchFlow
        </span>
        <div class="rf-intro__top-actions">
            <button type="button" class="rf-intro__ghost-btn" data-intro-sound aria-pressed="true" title="Bật hoặc tắt nhạc nền nhẹ">🔊 Âm thanh</button>
            <button type="button" class="rf-intro__ghost-btn" data-intro-motion aria-pressed="false">❚❚ Tạm dừng</button>
            <button type="button" class="rf-intro__ghost-btn rf-intro__ghost-btn--skip" data-intro-skip>Bỏ qua →</button>
        </div>
    </div>

    <div class="rf-intro__stage">
        {{-- MÀN 0: TITLE SCREEN ĐẦU GAME --}}
        <section class="rf-intro__screen rf-intro__screen--title" data-intro-screen="title">
            <p class="rf-intro__badge">
                <span class="rf-intro__badge-dot" aria-hidden="true"></span>
                {{ $introConfig['badge'] }}
            </p>

            {{-- Biểu tượng tập sách phép màu mở giữa cầu vồng --}}
            <svg class="rf-intro__emblem" viewBox="0 0 220 170" fill="none" aria-hidden="true">
                <defs>
                    <linearGradient id="rf-title-book-l" x1="0" y1="0" x2="1" y2="1">
                        <stop stop-color="#fffef7"/>
                        <stop offset="1" stop-color="#dbead0"/>
                    </linearGradient>
                    <linearGradient id="rf-title-book-r" x1="1" y1="0" x2="0" y2="1">
                        <stop stop-color="#fffef7"/>
                        <stop offset="1" stop-color="#cfe2c3"/>
                    </linearGradient>
                    <linearGradient id="rf-title-arc" x1="0" y1="0" x2="1" y2="0">
                        <stop stop-color="#ff8e8e"/>
                        <stop offset=".35" stop-color="#ffe27a"/>
                        <stop offset=".68" stop-color="#8ce6b0"/>
                        <stop offset="1" stop-color="#9cb4ff"/>
                    </linearGradient>
                </defs>
                <path class="rf-emblem-arc" d="M36 96 A 74 68 0 0 1 184 96" stroke="url(#rf-title-arc)" stroke-width="6" stroke-linecap="round" opacity=".88"/>
                <path class="rf-emblem-arc rf-emblem-arc--inner" d="M52 98 A 58 52 0 0 1 168 98" stroke="#deefae" stroke-width="2" stroke-dasharray="4 7" stroke-linecap="round" opacity=".7"/>
                <ellipse cx="110" cy="144" rx="68" ry="10" fill="#061d14" opacity=".45"/>
                <g class="rf-book-float">
                    <path d="M110 82 C 88 68, 56 68, 36 80 L 44 134 C 66 122, 92 124, 110 136 Z" fill="url(#rf-title-book-l)" stroke="#eaf5e2"/>
                    <path d="M110 82 C 132 68, 164 68, 184 80 L 176 134 C 154 122, 128 124, 110 136 Z" fill="url(#rf-title-book-r)" stroke="#dcead3"/>
                    <path d="M110 82 V 136" stroke="#4f7c62" stroke-width="2.5"/>
                    <path d="M56 94 Q 80 88 98 96 M58 106 Q 80 100 98 108 M122 96 Q 142 88 164 94 M122 108 Q 142 100 162 106" stroke="#4d7a60" stroke-width="2.6" stroke-linecap="round" opacity=".68"/>
                </g>
                <g class="rf-sparkle-group">
                    <path d="M110 34 L113 43 L122 46 L113 49 L110 58 L107 49 L98 46 L107 43 Z" fill="#fff6b8"/>
                    <circle cx="76" cy="54" r="3.5" fill="#deefae"/>
                    <circle cx="146" cy="52" r="3" fill="#a8e6ff"/>
                    <circle cx="130" cy="68" r="2.2" fill="#ffd6a5"/>
                </g>
            </svg>

            <h1 id="rf-intro-title" class="rf-intro__title">{{ $introConfig['title'] }}</h1>
            <p class="rf-intro__tagline">{{ $introConfig['tagline'] }}</p>

            <div class="rf-intro__start-wrap">
                <span class="rf-intro__start-pulse" aria-hidden="true"></span>
                <span class="rf-intro__start-pulse rf-intro__start-pulse--2" aria-hidden="true"></span>
                <button type="button" class="rf-intro__start-btn" data-intro-start>
                    <span>{{ $introConfig['startLabel'] }}</span>
                    <span class="rf-intro__start-icon" aria-hidden="true">▶</span>
                </button>
            </div>
            <p class="rf-intro__hint">Nhấn Bắt đầu để xem phim hoạt hình giới thiệu (~45 giây · có nhạc nền êm dịu)</p>
        </section>

        {{-- MÀN 1-5: RẠP CHIẾU CUTSCENE 5 HỒI --}}
        <section class="rf-intro__screen rf-intro__screen--cinema" data-intro-screen="story" hidden>
            <div class="rf-cinema__diorama" aria-hidden="true">
                {{-- HỒI 1: TẬP SÁCH MỞ TRANG GIỮA BÌNH MINH & CHIM GIẤY --}}
                <svg class="rf-scene" data-intro-scene="book-dawn" viewBox="0 0 420 250" fill="none">
                    <defs>
                        <radialGradient id="rf-s1-glow" cx="50%" cy="52%" r="48%">
                            <stop stop-color="#ffeaa0" stop-opacity=".75"/>
                            <stop offset="1" stop-color="#ffeaa0" stop-opacity="0"/>
                        </radialGradient>
                        <linearGradient id="rf-s1-page" x1="0" y1="0" x2="1" y2="1">
                            <stop stop-color="#fffef9"/>
                            <stop offset="1" stop-color="#e7f2dc"/>
                        </linearGradient>
                    </defs>
                    <circle class="rf-s-pulse" cx="210" cy="118" r="98" fill="url(#rf-s1-glow)"/>
                    {{-- Tia nắng xoay chậm --}}
                    <g class="rf-s-spin" style="transform-origin:210px 118px" stroke="#fff2b5" stroke-opacity=".38" stroke-width="2" stroke-linecap="round">
                        <line x1="210" y1="22" x2="210" y2="42"/><line x1="210" y1="194" x2="210" y2="214"/>
                        <line x1="114" y1="118" x2="134" y2="118"/><line x1="286" y1="118" x2="306" y2="118"/>
                        <line x1="142" y1="50" x2="156" y2="64"/><line x1="264" y1="172" x2="278" y2="186"/>
                        <line x1="278" y1="50" x2="264" y2="64"/><line x1="156" y1="172" x2="142" y2="186"/>
                    </g>
                    {{-- Mây mini bồng bềnh quanh sách --}}
                    <path class="rf-s-drift-l" d="M58 104h64c9 0 15-6 15-13s-6-12-13-13c-3-8-11-13-20-13-9 0-17 5-20 12-9 1-16 8-16 16 0 6 4 11 10 11Z" fill="#ffffff" opacity=".45"/>
                    <path class="rf-s-drift-r" d="M302 88h56c8 0 13-5 13-11 0-6-5-11-12-12-3-7-10-11-18-11-8 0-15 4-18 11-8 1-14 7-14 14 0 5 4 9 9 9Z" fill="#ffffff" opacity=".38"/>
                    {{-- Tập sách mở trang 3D --}}
                    <ellipse cx="210" cy="212" rx="112" ry="14" fill="#08241a" opacity=".45"/>
                    <g class="rf-s-float">
                        <path d="M98 186 L210 202 L322 186 L310 132 L210 144 L110 132 Z" fill="#235740"/>
                        <path class="rf-page-left" d="M210 128 C 176 108, 134 110, 102 126 L 114 186 C 148 172, 184 174, 210 192 Z" fill="url(#rf-s1-page)" stroke="#d9e8cf" stroke-width="1.5"/>
                        <path class="rf-page-right" d="M210 128 C 244 108, 286 110, 318 126 L 306 186 C 272 172, 236 174, 210 192 Z" fill="url(#rf-s1-page)" stroke="#cfe2c3" stroke-width="1.5"/>
                        <path class="rf-page-flip" d="M210 128 C 234 94, 266 94, 286 108 L 274 166 C 254 156, 228 162, 210 192 Z" fill="#fffef8" stroke="#e4eedc" stroke-width="1.2" opacity=".92"/>
                        <path d="M132 142 Q 165 134 194 146 M135 156 Q 167 148 194 160 M226 146 Q 255 134 288 142 M226 160 Q 253 148 285 156" stroke="#48755c" stroke-width="3" stroke-linecap="round" opacity=".55"/>
                    </g>
                    {{-- Hạt sáng & máy bay giấy bay lên từ trang sách --}}
                    <g class="rf-s-rise">
                        <path d="M208 62 L238 48 L220 74 L216 64 Z" fill="#fff7c2"/>
                        <path d="M168 88 L171 95 L178 98 L171 101 L168 108 L165 101 L158 98 L165 95 Z" fill="#deefae"/>
                        <path d="M254 80 L256 85 L261 87 L256 89 L254 94 L252 89 L247 87 L252 85 Z" fill="#ffd99a"/>
                        <circle cx="210" cy="96" r="4" fill="#fffef7"/>
                    </g>
                </svg>

                {{-- HỒI 2: CẦU VỒNG BẮC QUA MÂY + MẦM CÂY + BONG BÓNG TRONG SUỐT --}}
                <svg class="rf-scene" data-intro-scene="rainbow-garden" viewBox="0 0 420 250" fill="none" hidden>
                    <g class="rf-s-rainbow-draw" stroke-linecap="round">
                        <path class="rf-arc rf-arc--1" d="M62 192 A 148 136 0 0 1 358 192" stroke="#ff7d7d" stroke-width="11"/>
                        <path class="rf-arc rf-arc--2" d="M74 192 A 136 124 0 0 1 346 192" stroke="#ffb36b" stroke-width="11"/>
                        <path class="rf-arc rf-arc--3" d="M86 192 A 124 112 0 0 1 334 192" stroke="#ffe77a" stroke-width="11"/>
                        <path class="rf-arc rf-arc--4" d="M98 192 A 112 100 0 0 1 322 192" stroke="#9be382" stroke-width="11"/>
                        <path class="rf-arc rf-arc--5" d="M110 192 A 100 88 0 0 1 310 192" stroke="#78d8ea" stroke-width="11"/>
                        <path class="rf-arc rf-arc--6" d="M122 192 A 88 76 0 0 1 298 192" stroke="#9eaaff" stroke-width="11"/>
                    </g>
                    {{-- Hai cụm mây chân cầu vồng --}}
                    <g fill="#fffef9" opacity=".95" class="rf-s-float">
                        <path d="M36 206h104c12 0 21-8 21-18 0-9-8-17-18-18-4-11-15-18-28-18-13 0-24 7-28 17-4-2-9-3-14-3-12 0-22 9-23 20-10 2-17 9-17 18 0 1 1 2 3 2Z"/>
                        <path d="M276 206h104c12 0 21-8 21-18 0-9-8-17-18-18-4-11-15-18-28-18-13 0-24 7-28 17-4-2-9-3-14-3-12 0-22 9-23 20-10 2-17 9-17 18 0 1 1 2 3 2Z"/>
                    </g>
                    {{-- Mầm cây tri thức nảy lộc ở giữa --}}
                    <g class="rf-s-pop" style="transform-origin:210px 195px">
                        <path d="M210 196 V 136" stroke="#deefae" stroke-width="5" stroke-linecap="round"/>
                        <path d="M210 162 C 186 154, 174 134, 184 122 C 198 122, 210 138, 210 162 Z" fill="#a8e06c"/>
                        <path d="M210 152 C 234 144, 246 124, 236 112 C 222 112, 210 128, 210 152 Z" fill="#deefae"/>
                        <circle cx="210" cy="116" r="10" fill="#fff29c"/>
                    </g>
                    {{-- Bong bóng kính trong suốt bay lên --}}
                    <g class="rf-s-rise">
                        <circle cx="152" cy="114" r="13" fill="#ffffff" fill-opacity=".14" stroke="#ffffff" stroke-opacity=".55" stroke-width="1.5"/>
                        <circle cx="148" cy="109" r="3" fill="#ffffff" opacity=".8"/>
                        <circle cx="272" cy="96" r="17" fill="#a2f0ff" fill-opacity=".14" stroke="#ffffff" stroke-opacity=".55" stroke-width="1.5"/>
                        <circle cx="266" cy="90" r="3.8" fill="#ffffff" opacity=".8"/>
                        <circle cx="222" cy="64" r="9" fill="#ffeaa7" fill-opacity=".18" stroke="#fff7c2" stroke-opacity=".65" stroke-width="1.2"/>
                    </g>
                </svg>

                {{-- HỒI 3: TẬP SÁCH HỢP NHẤT CÔNG NGHỆ SỐ & VÒNG QUỸ ĐẠO TRONG SUỐT --}}
                <svg class="rf-scene" data-intro-scene="digital-orbit" viewBox="0 0 420 250" fill="none" hidden>
                    {{-- Vòng quỹ đạo kính quay --}}
                    <g class="rf-s-spin" style="transform-origin:210px 125px">
                        <ellipse cx="210" cy="125" rx="146" ry="54" stroke="#9ef0d2" stroke-opacity=".38" stroke-width="1.6" transform="rotate(-14 210 125)"/>
                        <circle cx="348" cy="92" r="7" fill="#deefae"/>
                    </g>
                    <g class="rf-s-spin-rev" style="transform-origin:210px 125px">
                        <ellipse cx="210" cy="125" rx="132" ry="48" stroke="#ffe794" stroke-opacity=".35" stroke-dasharray="5 8" stroke-width="1.6" transform="rotate(16 210 125)"/>
                        <circle cx="84" cy="90" r="6" fill="#92e3ff"/>
                    </g>
                    {{-- Màn hình số kính trong suốt (Glass Tablet) nổi trên trang sách --}}
                    <g class="rf-s-float">
                        <rect x="132" y="54" width="156" height="106" rx="16" fill="#133d2e" fill-opacity=".86" stroke="#deefae" stroke-width="2.2"/>
                        <rect x="144" y="66" width="132" height="72" rx="9" fill="#0c2a1f"/>
                        {{-- Thanh biểu đồ & nút Play số bên trong màn hình --}}
                        <rect x="156" y="102" width="16" height="24" rx="4" fill="#7dd8e8"/>
                        <rect x="178" y="90" width="16" height="36" rx="4" fill="#a8e06c"/>
                        <rect x="200" y="80" width="16" height="46" rx="4" fill="#deefae"/>
                        <circle cx="246" cy="102" r="18" fill="#deefae" fill-opacity=".22" stroke="#deefae" stroke-width="2"/>
                        <path d="M242 94 L255 102 L242 110 Z" fill="#fffef7"/>
                        {{-- Cuốn sách làm bệ nâng phía dưới --}}
                        <path d="M110 176 Q 160 162 210 176 Q 260 162 310 176 L 302 200 Q 256 188 210 202 Q 164 188 118 200 Z" fill="#fffef7" stroke="#cde2c2" stroke-width="1.5"/>
                        <path d="M210 176 V 202" stroke="#3c6b52" stroke-width="2.5"/>
                    </g>
                    {{-- Biểu tượng công nghệ bay xung quanh --}}
                    <g class="rf-s-pulse">
                        <rect x="70" y="128" width="32" height="32" rx="10" fill="#ffffff" fill-opacity=".14" stroke="#deefae" stroke-opacity=".5"/>
                        <path d="M82 144 h8 M86 140 v8" stroke="#deefae" stroke-width="2.5" stroke-linecap="round"/>
                        <rect x="318" y="130" width="32" height="32" rx="10" fill="#ffffff" fill-opacity=".14" stroke="#92e3ff" stroke-opacity=".5"/>
                        <circle cx="334" cy="146" r="6" stroke="#92e3ff" stroke-width="2.2"/>
                    </g>
                </svg>

                {{-- HỒI 4: MẢNH GHÉP TRI THỨC HỘI TỤ GIỮA ĐÊM SAO --}}
                <svg class="rf-scene" data-intro-scene="puzzle-map" viewBox="0 0 420 250" fill="none" hidden>
                    <g stroke="#deefae" stroke-opacity=".28" stroke-dasharray="4 6" stroke-width="1.5">
                        <line x1="90" y1="68" x2="178" y2="108"/>
                        <line x1="330" y1="68" x2="242" y2="108"/>
                        <line x1="98" y1="186" x2="178" y2="148"/>
                        <line x1="322" y1="186" x2="242" y2="148"/>
                    </g>
                    {{-- 4 mảnh ghép bay vào khớp nhau ở trung tâm --}}
                    <g class="rf-s-float">
                        <rect class="rf-piece rf-piece--1" x="144" y="64" width="60" height="58" rx="13" fill="#fffef7" stroke="#d9e8cf" stroke-width="2"/>
                        <rect class="rf-piece rf-piece--2" x="216" y="64" width="60" height="58" rx="13" fill="#deefae" stroke="#fffef7" stroke-width="2"/>
                        <rect class="rf-piece rf-piece--3" x="144" y="132" width="60" height="58" rx="13" fill="#b7d8ff" stroke="#fffef7" stroke-width="2"/>
                        <rect class="rf-piece rf-piece--4" x="216" y="132" width="60" height="58" rx="13" fill="#ffd9a8" stroke="#fffef7" stroke-width="2"/>
                        {{-- Nút sáng kết nối ở giữa --}}
                        <circle class="rf-s-pulse" cx="210" cy="127" r="18" fill="#103b2b" stroke="#fff6b8" stroke-width="3"/>
                        <path d="M210 118 L213 124 L219 127 L213 130 L210 136 L207 130 L201 127 L207 124 Z" fill="#fff6b8"/>
                    </g>
                    {{-- Đèn lồng dữ liệu bay nhẹ --}}
                    <circle class="rf-s-rise" cx="88" cy="68" r="8" fill="#ffeaa0"/>
                    <circle class="rf-s-rise" cx="332" cy="68" r="7" fill="#9ef0d2"/>
                    <circle class="rf-s-rise" cx="96" cy="186" r="6" fill="#c7b2ff"/>
                    <circle class="rf-s-rise" cx="324" cy="186" r="8" fill="#ffbfa8"/>
                </svg>

                {{-- HỒI 5: CỔNG ÁNH SÁNG & KHIÊN BẢO MẬT NHIỆM VỤ --}}
                <svg class="rf-scene" data-intro-scene="portal-shield" viewBox="0 0 420 250" fill="none" hidden>
                    <g class="rf-s-spin" style="transform-origin:210px 125px">
                        <circle cx="210" cy="125" r="96" stroke="#deefae" stroke-opacity=".35" stroke-width="2" stroke-dasharray="10 8"/>
                    </g>
                    <g class="rf-s-spin-rev" style="transform-origin:210px 125px">
                        <circle cx="210" cy="125" r="76" stroke="#9be3ff" stroke-opacity=".42" stroke-width="2" stroke-dasharray="3 9"/>
                    </g>
                    <circle class="rf-s-pulse" cx="210" cy="125" r="66" fill="#deefae" fill-opacity=".14"/>
                    <g class="rf-s-float">
                        <path d="M210 52 L272 76 V 126 C 272 168 246 196 210 210 C 174 196 148 168 148 126 V 76 L 210 52 Z" fill="#174935" stroke="#deefae" stroke-width="3"/>
                        <circle cx="210" cy="126" r="30" fill="#deefae"/>
                        <path d="m197 126 9 9 18-19" stroke="#103b2b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
                    </g>
                    <path class="rf-s-rise" d="M126 74 L129 81 L136 84 L129 87 L126 94 L123 87 L116 84 L123 81 Z" fill="#fff6b8"/>
                    <path class="rf-s-rise" d="M294 64 L297 71 L304 74 L297 77 L294 84 L291 77 L284 74 L291 71 Z" fill="#deefae"/>
                </svg>
            </div>

            {{-- Hộp thoại điện ảnh ở nửa dưới --}}
            <div class="rf-cinema__panel">
                <div class="rf-intro__story-content" data-intro-story-content aria-live="polite">
                    <p class="rf-intro__story-meta" data-intro-step-meta></p>
                    <h2 class="rf-intro__story-heading" data-intro-heading></h2>
                    <p class="rf-intro__story-body" data-intro-body></p>
                </div>

                <div class="rf-intro__stats" data-intro-stats hidden></div>

                {{-- Thanh timeline 5 hồi kiểu trình phát phim --}}
                <div class="rf-cinema__timeline">
                    <div class="rf-cinema__chapters" data-intro-chapters role="tablist" aria-label="Các hồi của phim giới thiệu"></div>
                    <div class="rf-cinema__bar-row">
                        <span class="rf-cinema__clock" data-intro-clock>00:00 / 00:45</span>
                        <div class="rf-intro__progress-track" aria-hidden="true">
                            <div class="rf-intro__progress-fill" data-intro-progress></div>
                        </div>
                    </div>
                </div>

                <div class="rf-intro__controls">
                    <p class="rf-cinema__tip">Mẹo: chạm bầu trời để tạo sao lấp lánh · phím ← / → để chuyển hồi</p>
                    <div class="rf-intro__nav-btns">
                        <button type="button" class="rf-intro__cta rf-intro__cta--secondary" data-intro-prev hidden>← Hồi trước</button>
                        <button type="button" class="rf-intro__cta" data-intro-next>
                            <span data-intro-next-label>{{ $introConfig['nextLabel'] }}</span>
                            <span aria-hidden="true">→</span>
                        </button>
                    </div>
                </div>
            </div>
        </section>
    </div>
</div>

<script type="application/json" id="rf-intro-config">@json($introConfig)</script>

@php
    // Muốn dùng file video thật: chỉ cần chép file vào public/videos/survey-intro.mp4
    $videoRelativePath = 'videos/survey-intro.mp4';
    $hasVideoFile = is_file(public_path($videoRelativePath));
    $videoUrl = $hasVideoFile ? asset($videoRelativePath) : null;

    // Kịch bản mini-reel (~45 giây) đồng bộ với phim mở đầu khi chưa có file MP4
    $reelSlides = [
        [
            'time' => '00:00',
            'sky' => 'dawn',
            'tag' => 'Hồi I · Bình minh tri thức',
            'title' => 'Mở ra từ những trang sách đầu tiên',
            'caption' => 'Mỗi buổi học là hạt mầm nuôi dưỡng trí tò mò và niềm vui khám phá.',
            'durationMs' => 8500,
        ],
        [
            'time' => '00:09',
            'sky' => 'rainbow',
            'tag' => 'Hồi II · Cầu vồng mầm non',
            'title' => 'Thế giới lớp học đầy sắc màu',
            'caption' => 'Hình ảnh, âm thanh và tương tác biến mỗi giờ học thành cuộc phiêu lưu.',
            'durationMs' => 8500,
        ],
        [
            'time' => '00:17',
            'sky' => 'digital',
            'tag' => 'Hồi III · Công nghệ số',
            'title' => 'Trang sách nối nhịp cùng công nghệ',
            'caption' => 'Học liệu số tiếp thêm đôi cánh để bài giảng sinh động và gần gũi hơn.',
            'durationMs' => 9000,
        ],
        [
            'time' => '00:26',
            'sky' => 'twilight',
            'tag' => 'Hồi IV · Tiếng nói của bạn',
            'title' => 'Mảnh ghép quan trọng của nghiên cứu',
            'caption' => 'Chia sẻ thực tế của bạn giúp nhóm nghiên cứu hoàn thiện giải pháp sát thực tiễn.',
            'durationMs' => 9000,
        ],
        [
            'time' => '00:35',
            'sky' => 'portal',
            'tag' => 'Hồi V · Sẵn sàng',
            'title' => '3–5 phút · Tự nguyện & Bảo mật',
            'caption' => 'Chọn Trường và Nhóm ở khung bên dưới để bắt đầu phiếu khảo sát ngay.',
            'durationMs' => 10000,
        ],
    ];
@endphp

<section class="rf-hero-video" data-hero-video data-reel-sky="dawn" aria-label="Video giới thiệu khảo sát">
    <div class="rf-hero-video__header">
        <span class="rf-hero-video__eyebrow">
            <span class="rf-hero-video__rec" aria-hidden="true"></span>
            Phim giới thiệu khảo sát
        </span>
        <span class="rf-hero-video__duration" data-video-time>{{ $hasVideoFile ? 'MP4' : '00:00 / 00:45' }}</span>
    </div>

    <div class="rf-hero-video__frame">
        @if ($hasVideoFile)
            <video class="rf-hero-video__native" controls playsinline preload="metadata" data-native-video>
                <source src="{{ $videoUrl }}" type="video/mp4">
                Trình duyệt của bạn không hỗ trợ phát video HTML5.
            </video>
        @else
            <div class="rf-hero-video__reel" data-video-reel>
                <div class="rf-hero-video__reel-bg" aria-hidden="true">
                    <svg class="rf-hero-video__rainbow" viewBox="0 0 400 180" fill="none">
                        <path d="M30 180 A 170 155 0 0 1 370 180" stroke="#ff8686" stroke-width="8" stroke-linecap="round" opacity=".55"/>
                        <path d="M42 180 A 158 143 0 0 1 358 180" stroke="#ffd875" stroke-width="8" stroke-linecap="round" opacity=".55"/>
                        <path d="M54 180 A 146 131 0 0 1 346 180" stroke="#9be382" stroke-width="8" stroke-linecap="round" opacity=".55"/>
                        <path d="M66 180 A 134 119 0 0 1 334 180" stroke="#82dcff" stroke-width="8" stroke-linecap="round" opacity=".55"/>
                    </svg>
                    <div class="rf-hero-video__reel-ring"></div>
                    <div class="rf-hero-video__reel-ring rf-hero-video__reel-ring--inner"></div>
                    <svg class="rf-hero-video__cloud rf-hero-video__cloud--a" viewBox="0 0 160 60" fill="none">
                        <path d="M22 48h114c12 0 21-8 21-17 0-9-8-16-17-17-4-9-14-14-26-14-12 0-22 6-27 14-4-2-8-3-12-3-11 0-20 8-21 17-10 1-18 8-18 17 0 2 1 3 6 3Z" fill="#ffffff"/>
                    </svg>
                    <svg class="rf-hero-video__cloud rf-hero-video__cloud--b" viewBox="0 0 160 60" fill="none">
                        <path d="M22 48h114c12 0 21-8 21-17 0-9-8-16-17-17-4-9-14-14-26-14-12 0-22 6-27 14-4-2-8-3-12-3-11 0-20 8-21 17-10 1-18 8-18 17 0 2 1 3 6 3Z" fill="#ffffff"/>
                    </svg>
                </div>

                <div class="rf-hero-video__reel-stage" aria-live="polite">
                    <span class="rf-hero-video__reel-tag" data-reel-tag>{{ $reelSlides[0]['tag'] }}</span>
                    <h2 class="rf-hero-video__reel-title" data-reel-title>{{ $reelSlides[0]['title'] }}</h2>
                    <p class="rf-hero-video__reel-caption" data-reel-caption>{{ $reelSlides[0]['caption'] }}</p>
                </div>

                <button type="button" class="rf-hero-video__big-play" data-intro-replay aria-label="Mở phim giới thiệu toàn màn hình" title="Xem bản điện ảnh toàn màn hình">
                    <span>⛶</span>
                </button>
            </div>

            <div class="rf-hero-video__controls">
                <button type="button" class="rf-hero-video__ctrl-btn" data-reel-toggle aria-label="Phát hoặc tạm dừng">
                    <span data-reel-ctrl-label>❚❚ Tạm dừng</span>
                </button>
                <div class="rf-hero-video__timeline" aria-hidden="true">
                    <div class="rf-hero-video__timeline-fill" data-reel-progress></div>
                </div>
                <button type="button" class="rf-hero-video__ctrl-btn" data-reel-restart aria-label="Phát lại từ đầu">↺</button>
                <button type="button" class="rf-hero-video__ctrl-btn rf-hero-video__ctrl-btn--cinema" data-intro-replay>▶ Toàn màn hình</button>
            </div>

            <script type="application/json" id="rf-hero-reel-data">@json($reelSlides)</script>
        @endif
    </div>

    <p class="rf-hero-video__note">
        @if ($hasVideoFile)
            Đang phát video giới thiệu chính thức của nghiên cứu.
        @else
            Bấm <strong>Toàn màn hình</strong> để xem trọn bộ phim giới thiệu 5 hồi (~45 giây) kèm nhạc nền êm dịu.
        @endif
    </p>
</section>

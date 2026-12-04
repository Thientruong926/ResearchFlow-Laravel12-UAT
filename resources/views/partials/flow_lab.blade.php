<section id="flow-lab" class="flow-lab" aria-labelledby="flow-question" hidden>
    <header><span class="flow-label">Chơi thử với dữ liệu minh họa</span>
        <h2 id="flow-question">Khi học một điều mới, bạn thích bắt đầu bằng cách nào?</h2></header>
    <div class="flow-stage">
        <svg viewBox="0 0 300 136" aria-hidden="true" class="flow-ink">
            <g data-scene="0"><path class="page-line" d="M93 49 Q120 47 139 59 M93 60 Q120 58 139 70 M162 60 Q186 47 207 49 M162 71 Q186 58 207 60"/><path d="M150 100 Q124 78 83 84 V37 Q124 32 150 53 Q175 32 217 37 V84 Q178 78 150 100 V53"/></g>
            <g data-scene="1"><rect x="83" y="42" width="13" height="53"/><rect x="123" y="35" width="13" height="60"/><rect x="163" y="28" width="13" height="67"/></g>
            <g data-scene="2"><path d="M77 34 H151 Q162 34 162 45 V68 H117 L101 81 V68 H77 Z M173 58 H223 V91 H209 V102 L194 91 H158 V79"/><path class="network-line" d="M94 50 L142 73 L194 50 L212 83 L142 73 L106 90 Z"/><circle cx="120" cy="55" r="4"/></g>
        </svg>
        <div class="flow-points" aria-label="Các phiếu minh họa"></div>
    </div>
    <p class="flow-status" aria-live="polite"></p>
    <div class="flow-answers" aria-label="Lựa chọn mẫu">
        <button type="button" data-answer="0">Xem minh họa</button>
        <button type="button" data-answer="1">Tự làm thử</button>
        <button type="button" data-answer="2">Trao đổi với người khác</button>
    </div>
    <div class="flow-tools">
        <button type="button" data-layout>Gom theo lựa chọn</button>
        <button type="button" data-demo>▶ Xem trong 15 giây</button>
    </div>
    <details class="flow-detail"><summary>Khám phá phiếu và dòng dữ liệu</summary>
        <div class="flow-compare">
            <div class="flow-record">
                <small>Phiếu trả lời mẫu</small><strong data-slip-name></strong>
                <button type="button" data-reveal-cell><span data-slip-answer></span><span aria-hidden="true"> →</span></button>
            </div>
            <div class="flow-sheet">
                <small>Bảng dữ liệu mẫu</small>
                <table><thead><tr><th>Phiếu</th><th>Cách học</th></tr></thead>
                    <tbody><tr><td data-cell-id></td><td data-cell-answer tabindex="-1"></td></tr></tbody></table>
            </div>
            <i class="flow-divider" aria-hidden="true"></i>
        </div>
        <label>Kéo để xem phiếu và dòng dữ liệu <input type="range" min="0" max="100" value="0"></label>
    </details>
    <details class="flow-detail"><summary>Thử câu hỏi rẽ nhánh</summary>
        <p>Bạn đã dùng công cụ số để học chưa?</p>
        <div class="branch-choices">
        <button type="button" data-branch="Bạn thường dùng công cụ nào?">Đã từng</button>
        <button type="button" data-branch="Bạn muốn thử công cụ nào đầu tiên?">Chưa từng</button>
        </div>
        <svg class="branch-tracks" viewBox="0 0 240 39" preserveAspectRatio="none" aria-hidden="true" hidden>
            <path d="M60 1 V10 Q60 19 72 19 H110 Q120 19 120 30 V38"/>
            <path d="M180 1 V10 Q180 19 168 19 H130 Q120 19 120 30 V38"/>
        </svg>
        <p class="flow-branch" aria-live="polite"></p>
    </details>
    <a class="flow-to-survey" href="#start" hidden>Chọn phiếu khảo sát của bạn <span aria-hidden="true">↗</span></a>
</section>

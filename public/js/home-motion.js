(() => {
    const school = document.querySelector('#school');
    if (school) {
        const form = school.form;
        const ticket = form.querySelector('[data-ticket]');
        const submit = form.querySelector('[type="submit"]');
        function refreshTicket() {
            const group = form.querySelector('[name="group"]:checked');
            const selected = school.selectedOptions[0];
            const complete = Boolean(school.value && group);
            ticket.hidden = !complete;
            submit.disabled = false;
            if (!complete) return;
            const titles = JSON.parse(selected.dataset.surveys);
            const assigned = Object.hasOwn(titles, group.value);
            const groupName = group.closest('label').querySelector('span').textContent.trim();
            ticket.dataset.available = String(assigned);
            ticket.querySelector('[data-ticket-title]').textContent = assigned
                ? titles[group.value] || 'Phiếu khảo sát dành cho ' + groupName
                : 'Chưa có phiếu cho lựa chọn này';
            ticket.querySelector('[data-ticket-meta]').textContent = assigned
                ? selected.textContent.trim() + ' · ' + groupName
                : 'Hãy chọn trường hoặc nhóm khác để tiếp tục.';
            submit.disabled = !assigned;
        }
        form.addEventListener('change', refreshTicket);
        window.addEventListener('pageshow', refreshTicket);
        refreshTicket();
    }

    const lab = document.querySelector('#flow-lab');
    if (!lab) return;
    const find = selector => lab.querySelector(selector);
    const stage = find('.flow-points');
    const status = find('.flow-status');
    const choices = [...lab.querySelectorAll('[data-answer]')];
    const labels = choices.map(button => button.textContent);
    const responses = [0, 1, 2, 0, 2, 1, 0, 2, 0, 1, 2, 0, null];
    const mine = responses.length - 1;
    let columns = true;
    let inspected = mine;
    let demoTimers = [];
    let sceneTimer;
    const ink = find('.flow-ink');
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    // Landmarks on the book, dominoes and conversation in the 300 × 136 SVG.
    const landmarks = [
        [[83,37],[107,37],[130,43],[150,53],[174,42],[196,36],[217,37],[217,84],[185,86],[150,100],[121,88],[83,84],[150,68]],
        [[83,42],[96,42],[96,95],[83,95],[123,35],[136,35],[136,95],[123,95],[163,28],[176,28],[176,95],[163,95],[69,32]],
        [[77,34],[151,34],[162,45],[162,68],[117,68],[101,81],[77,68],[173,58],[223,58],[223,91],[209,102],[158,79],[120,55]]
    ];
    function finishScene() {
        clearTimeout(sceneTimer);
        ink.classList.remove('playing');
        stage.classList.remove('in-scene');
    }
    const points = responses.map((group, index) => {
        const point = document.createElement('button');
        point.type = 'button';
        point.className = 'flow-point';
        point.classList.toggle('mine', index === mine);
        point.addEventListener('click', () => {
            stopDemo();
            inspect(index);
        });
        point.addEventListener('focus', () => inspect(index));
        stage.append(point);
        return point;
    });

    function description(index) {
        const name = index === mine ? 'Phiếu của bạn' : 'Phiếu mẫu ' + (index + 1);
        return name + ' · ' + (labels[responses[index]] ?? 'Chưa chọn');
    }

    function inspect(index) {
        inspected = index;
        const label = labels[responses[index]] ?? 'Chưa chọn';
        status.textContent = responses[mine] === null && index === mine
            ? 'Kéo chấm sáng vào một lựa chọn hoặc chạm đáp án bên dưới.'
            : description(index);
        find('[data-slip-name]').textContent = index === mine ? 'Phiếu của bạn' : 'Phiếu mẫu ' + (index + 1);
        find('[data-cell-id]').textContent = String(index + 1).padStart(2, '0');
        find('[data-cell-answer]').textContent = label;
        find('[data-slip-answer]').textContent = label;
        const reveal = find('[data-reveal-cell]');
        reveal.disabled = responses[index] === null;
        reveal.setAttribute('aria-label', 'Xem ô dữ liệu của đáp án ' + label);
        points.forEach((p, i) => p.classList.toggle('inspected', i === index));
    }

    function draw() {
        const counts = [0, 0, 0];
        responses.forEach((group, index) => {
            let x = 50, y = 15;
            if (group !== null) {
                const rank = counts[group]++;
                const center = 18 + group * 32;
                x = columns ? center : center + Math.cos(rank * 1.9) * (rank ? 7 : 0);
                y = columns ? 88 - rank * 13 : 60 + Math.sin(rank * 1.9) * (rank ? 26 : 0);
            }
            const p = points[index];
            p.dataset.group = group ?? '';
            p.style.left = x + '%';
            p.style.top = y + '%';
            p.setAttribute('aria-label', description(index));
        });
        choices.forEach((button, i) => {
            button.dataset.count = counts[i];
            button.setAttribute('aria-label', labels[i] + ', ' + counts[i] + ' phiếu mẫu');
            button.setAttribute('aria-pressed', String(responses[mine] === i));
        });
        find('[data-layout]').textContent = columns ? 'Gom theo lựa chọn' : 'Xếp thành cột';
        inspect(inspected);
    }

    function select(group) {
        find('.flow-to-survey').hidden = false;
        responses[mine] = group;
        inspected = mine;
        draw();
        finishScene();
        if (reduceMotion.matches) return;
        const matrix = ink.getScreenCTM();
        if (!matrix) return;
        const box = stage.getBoundingClientRect();
        ink.dataset.active = group;
        void ink.getBoundingClientRect();
        ink.classList.add('playing');
        stage.classList.add('in-scene');
        points.forEach((point, i) => {
            const [x, y] = landmarks[group][i];
            const target = new DOMPoint(x, y).matrixTransform(matrix);
            point.style.left = (target.x - box.left) + 'px';
            point.style.top = (target.y - box.top) + 'px';
        });
        sceneTimer = setTimeout(() => { finishScene(); draw(); }, 1280);
    }
    function stopDemo() {
        demoTimers.forEach(clearTimeout);
        demoTimers = [];
        find('[data-demo]').setAttribute('aria-pressed','false');
        find('[data-demo]').textContent = '▶ Xem trong 15 giây';
    }
    choices.forEach((button, i) => button.addEventListener('click', () => { stopDemo(); select(i); }));
    find('[data-layout]').onclick = () => { stopDemo(); finishScene(); columns = !columns; draw(); };
    find('[data-demo]').onclick = () => {
        if (demoTimers.length) { stopDemo(); return; }
        columns = true;
        select(0);
        find('[data-demo]').setAttribute('aria-pressed','true');
        find('[data-demo]').textContent = 'Ⅱ Dừng trình diễn';
        const schedule = (ms, action) => demoTimers.push(setTimeout(action, ms));
        schedule(3000, () => select(1));
        schedule(6000, () => select(2));
        schedule(9000, () => { columns = false; draw(); });
        schedule(12000, () => { columns = true; draw(); });
        schedule(15000, stopDemo);
    };
    const drag = points[mine];
    let start;
    drag.onpointerdown = event => {
        if (!event.isPrimary || event.button !== 0) return;
        stopDemo();
        finishScene(); draw();
        start = [event.clientX, event.clientY];
        drag.setPointerCapture(event.pointerId);
    };
    function targetAt(x, y) {
        return choices.find(button => {
            const box = button.getBoundingClientRect();
            return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
        });
    }
    drag.onpointermove = event => {
        if (!start || !event.isPrimary) return;
        drag.style.translate = (event.clientX - start[0]) + 'px ' + (event.clientY - start[1]) + 'px';
        const target = targetAt(event.clientX, event.clientY);
        choices.forEach(button => button.classList.toggle('drop-target', button === target));
    };
    function resetDrag() {
        start = null;
        drag.style.translate = '';
        choices.forEach(button => button.classList.remove('drop-target'));
    }
    drag.onpointerup = event => {
        if (!start || !event.isPrimary) return;
        const hit = targetAt(event.clientX, event.clientY);
        resetDrag();
        if (hit) select(Number(hit.dataset.answer));
    };
    drag.onlostpointercapture = drag.onpointercancel = resetDrag;
    const compareRange = find('input[type=range]');
    function updateComparison() {
        const value = Number(compareRange.value);
        find('.flow-compare').style.setProperty('--cut', (100 - value) + '%');
        find('.flow-record').inert = value === 100;
        find('.flow-sheet').inert = value === 0;
    }
    compareRange.oninput = () => {
        stopDemo();
        updateComparison();
    };
    find('[data-reveal-cell]').onclick = () => {
        stopDemo();
        compareRange.value = 100;
        updateComparison();
        const cell = find('[data-cell-answer]');
        cell.focus({preventScroll:true});
        if (!reduceMotion.matches) {
            cell.animate([{backgroundColor:'#deefae'}, {backgroundColor:'#f5f0fd'}], 850);
        }
    };
    updateComparison();
    const branches = [...lab.querySelectorAll('[data-branch]')];
    branches.forEach((button, index) => button.onclick = () => {
        stopDemo();
        const output = find('.flow-branch');
        const tracks = find('.branch-tracks');
        tracks.hidden = false;
        tracks.removeAttribute('hidden');
        tracks.querySelectorAll('path').forEach((path, i) => path.classList.toggle('lit', i === index));
        output.textContent = button.dataset.branch;
        branches.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) output.animate(
            [{opacity: 0, transform: 'translateX(-10px)'}, {opacity: 1, transform: 'none'}], 260);
    });
    draw();
    lab.hidden = false;
    lab.parentElement.querySelector('.hero-art').hidden = true;
})();

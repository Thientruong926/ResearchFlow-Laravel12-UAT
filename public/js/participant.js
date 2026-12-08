(() => {
    const invalidStart = document.querySelector('[data-start-errors] [aria-invalid="true"]');
    invalidStart?.focus();

    const form = document.querySelector('[data-survey]');
    if (!form) return;

    const steps = [...form.querySelectorAll('[data-step]')];
    const review = form.querySelector('[data-review]');
    const reviewList = form.querySelector('[data-review-list]');
    const progress = form.querySelector('[data-progress]');
    const progressText = form.querySelector('[data-progress-text]');
    const progressPercent = form.querySelector('[data-progress-percent]');
    const progressCheer = form.querySelector('[data-progress-cheer]');
    const back = form.querySelector('[data-back]');
    const next = form.querySelector('[data-next]');
    const send = form.querySelector('[data-send]');
    const serverError = form.querySelector('[data-server-error]');
    const networkError = form.querySelector('[data-network-error]');
    const submitStatus = form.querySelector('[data-submit-status]');
    const questionsIn = step => [...step.querySelectorAll('[data-question]')].filter(question => !question.hidden);
    const controlsIn = question => [...question.querySelectorAll('input, textarea, select')].filter(control => !control.disabled);
    let current = steps[0];
    let submitting = false;
    let editing = null;
    let reviewSnapshot = new Map();
    let stepReadyNotified = new WeakSet();
    const meter = progress.querySelector('[data-section-meter]');

    function syncAnsweredCards() {
        questionsIn(current).forEach(question => {
            if (!question.classList.contains('question')) return;
            question.classList.toggle('is-answered', answersOf(question).length > 0);
        });
    }

    function stepRequiredComplete(step) {
        const qs = questionsIn(step);
        if (!qs.length) return false;
        return qs.every(question => !question.hasAttribute('data-required') || answersOf(question).length > 0);
    }

    function updateProgressMood(position, total) {
        const pct = Math.round((position / total) * 100);
        if (progressPercent) progressPercent.textContent = pct + '%';
        if (!progressCheer) return;
        if (current === review) {
            progressCheer.textContent = 'Chỉ còn bước kiểm tra và gửi!';
        } else if (position === 1) {
            progressCheer.textContent = 'Sẵn sàng khởi đầu';
        } else if (pct >= 75) {
            progressCheer.textContent = 'Sắp hoàn thành rồi';
        } else if (pct >= 50) {
            progressCheer.textContent = 'Đã qua nửa chặng đường';
        } else {
            progressCheer.textContent = 'Tiến độ đang rất tốt';
        }
    }

    function updateMeter() {
        syncAnsweredCards();
        meter.hidden = !current.classList.contains('question-step');
        if (!meter.hidden) {
            const filled = questionsIn(current).map(question => answersOf(question).length > 0);
            meter.querySelector('[data-section-count]').textContent =
                'Đã trả lời ' + filled.filter(Boolean).length + ' / ' + filled.length + ' câu trong phần này';
            const dots = meter.querySelector('.answer-dots');
            if (dots.children.length !== filled.length) {
                dots.replaceChildren(...filled.map(() => document.createElement('i')));
            }
            filled.forEach((done, i) => dots.children[i].classList.toggle('filled', done));
        }

        if (current !== review && stepRequiredComplete(current)) {
            if (!stepReadyNotified.has(current)) {
                stepReadyNotified.add(current);
                next.classList.remove('is-ready');
                void next.offsetWidth;
                next.classList.add('is-ready');
            }
        } else {
            stepReadyNotified.delete(current);
            next.classList.remove('is-ready');
        }
    }

    // Subtle live character counter for text & paragraph answers
    form.querySelectorAll('textarea[maxlength], input[type="text"][maxlength]').forEach(field => {
        const max = Number(field.getAttribute('maxlength'));
        if (!max) return;
        const counter = document.createElement('p');
        counter.className = 'char-counter';
        counter.hidden = true;
        field.insertAdjacentElement('afterend', counter);
        const refresh = () => {
            const len = field.value.length;
            counter.hidden = len === 0;
            counter.textContent = len.toLocaleString('vi-VN') + ' / ' + max.toLocaleString('vi-VN') + ' ký tự';
        };
        field.addEventListener('input', refresh);
        refresh();
    });

    form.noValidate = true;
    progress.hidden = false;

    function setQuestionError(question, message) {
        const error = question.querySelector('[data-field-error]');
        error.textContent = message;
        error.hidden = !message;
        controlsIn(question).forEach(control => {
            if (message) control.setAttribute('aria-invalid', 'true');
            else control.removeAttribute('aria-invalid');
        });
    }

    function updateBranches() {
        const use = form.querySelector('[name="use"]:checked')?.value;
        form.querySelectorAll('[data-when-use]').forEach(question => {
            const active = use === question.dataset.whenUse;
            question.hidden = !active;
            question.querySelectorAll('select, input').forEach(control => {
                control.disabled = !active;
                control.required = active;
                if (!active) control.removeAttribute('aria-invalid');
            });
            if (!active) setQuestionError(question, '');
        });
    }

    function activeSteps() {
        return steps.filter(step => step === review || questionsIn(step).length > 0);
    }

    function answersOf(question) {
        return controlsIn(question).flatMap(control => {
            if (['checkbox', 'radio'].includes(control.type)) {
                return control.checked ? [control.closest('label').querySelector('span').textContent.trim()] : [];
            }
            if (!control.value.trim()) return [];
            return [control.tagName === 'SELECT' ? control.selectedOptions[0].textContent.trim() : control.value];
        });
    }

    function renderReview() {
        const previous = reviewSnapshot;
        reviewSnapshot = new Map();
        let returnFocus = null;
        reviewList.replaceChildren();
        activeSteps().slice(1, -1).forEach(step => {
            questionsIn(step).forEach(question => {
                const row = document.createElement('div');
                row.className = 'review-row';
                const copy = document.createElement('div');
                const title = document.createElement('p');
                title.className = 'review-title';
                title.textContent = question.querySelector('[data-question-title]').textContent;
                const answer = document.createElement('p');
                const values = answersOf(question);
                const key = JSON.stringify(values);
                reviewSnapshot.set(question, key);
                answer.textContent = values.join(' · ') || 'Chưa trả lời';
                if (editing && previous.get(question) !== key) {
                    const mark = document.createElement('span');
                    mark.className = 'review-updated';
                    mark.textContent = 'Đã cập nhật';
                    copy.append(mark);
                    row.classList.add('was-edited');
                }
                copy.append(title, answer);
                const edit = document.createElement('button');
                edit.type = 'button';
                edit.className = 'text-link';
                edit.textContent = 'Sửa';
                edit.setAttribute('aria-label', 'Sửa câu hỏi: '+title.textContent);
                if (editing === question) returnFocus = edit;
                edit.addEventListener('click', () => {
                    editing = question;
                    show(step, controlsIn(question)[0]);
                });
                row.append(copy, edit);
                reviewList.append(row);
            });
        });
        editing = null;
        return returnFocus;
    }

    function show(step, focus = null) {
        const available = activeSteps();
        const direction = steps.indexOf(step) - steps.indexOf(current);
        current = step;
        steps.forEach(item => { item.hidden = item !== current; });
        const position = available.indexOf(current) + 1;
        const section = current.classList.contains('question-step');
        const sectionNumber = available.filter(item => item.classList.contains('question-step')).indexOf(current) + 1;
        const title = section ? 'Phần '+sectionNumber : current.dataset.title;
        progressText.textContent = 'Bước '+position+' / '+available.length+' · '+title;
        updateProgressMood(position, available.length);
        const bar = progress.querySelector('progress');
        bar.max = available.length;
        bar.value = position;
        back.hidden = current === available[0];
        next.hidden = current === review;
        send.hidden = current !== review;
        if (current === review) focus = renderReview() || focus;
        next.querySelector('[data-next-label]').textContent = editing ? 'Trở lại bản xem trước' : 'Tiếp tục';
        updateMeter();
        focus?.focus();
        if (direction && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            current.animate([{opacity: .55, transform: 'translateX(' + Math.sign(direction) * 10 + 'px)'}, {opacity: 1, transform: 'none'}], 200);
            focus?.closest('[data-question]')?.animate([{backgroundColor: '#deefae'}, {backgroundColor: 'transparent'}], 650);
        }
    }

    function validationMessage(question) {
        const controls = controlsIn(question);
        const first = controls[0];
        if (question.hasAttribute('data-required') && first?.type === 'checkbox' && !controls.some(control => control.checked)) {
            return 'Chọn ít nhất một phương án để tiếp tục.';
        }
        const invalid = controls.find(control => !control.validity.valid);
        if (invalid?.validity.valueMissing) {
            return invalid.name === 'consent' ? 'Bạn cần xác nhận đồng ý để tiếp tục.' : 'Vui lòng trả lời câu hỏi này.';
        }
        if (invalid) {
            return invalid.type === 'number' ? 'Nhập một số nguyên từ 0 đến 100.' : 'Kiểm tra lại câu trả lời này.';
        }
        if (first?.name === 'digital' && Number(first.value) > Number(form.elements.namedItem('total').value)) {
            return 'Số buổi sử dụng công cụ số không được lớn hơn tổng số buổi.';
        }
        return '';
    }

    function firstInvalid(step) {
        let first = null;
        for (const question of questionsIn(step)) {
            const message = validationMessage(question);
            setQuestionError(question, message);
            if (message && !first) first = controlsIn(question)[0];
        }
        return first;
    }

    next.addEventListener('click', () => {
        if (editing) {
            for (const step of activeSteps().slice(0, -1)) {
                const missing = firstInvalid(step);
                if (missing) { show(step, missing); return; }
            }
            show(review, review.querySelector('h2'));
            return;
        }
        const invalid = firstInvalid(current);
        if (invalid) { invalid.focus(); return; }
        const available = activeSteps();
        const following = available[available.indexOf(current) + 1];
        show(following, following.querySelector('h2'));
    });

    back.addEventListener('click', () => {
        editing = null;
        const available = activeSteps();
        const previous = available[available.indexOf(current) - 1];
        show(previous, previous.querySelector('h2'));
    });

    function updateQuestion(event) {
        if (event.target.name === 'use') updateBranches();
        updateMeter();
        const question = event.target.closest('[data-question]');
        if (question?.querySelector('[aria-invalid="true"]')) setQuestionError(question, validationMessage(question));
    }
    form.addEventListener('input', updateQuestion);
    form.addEventListener('change', updateQuestion);

    form.addEventListener('submit', event => {
        if (submitting || current !== review) { event.preventDefault(); return; }
        for (const step of activeSteps().slice(0, -1)) {
            const invalid = firstInvalid(step);
            if (!invalid) continue;
            event.preventDefault();
            show(step, invalid);
            return;
        }
        if (navigator.onLine === false) {
            event.preventDefault();
            networkError.hidden = false;
            networkError.focus();
            return;
        }
        networkError.hidden = true;
        submitting = true;
        send.disabled = true;
        back.disabled = true;
        submitStatus.textContent = 'Đang gửi câu trả lời…';
    });

    addEventListener('pageshow', () => {
        submitting = false;
        send.disabled = false;
        back.disabled = false;
        submitStatus.textContent = '';
    });
    addEventListener('online', () => { networkError.hidden = true; });

    updateBranches();
    const invalid = form.querySelector('[data-question]:not([hidden]) [aria-invalid="true"]');
    const start = invalid?.closest('[data-step]') || (form.hasAttribute('data-returned') && serverError ? review : steps[0]);
    show(start, invalid || serverError);
})();

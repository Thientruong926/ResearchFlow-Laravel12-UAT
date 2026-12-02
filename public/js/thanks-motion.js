(() => {
    const period = document.querySelector('.thanks-period');
    const start = document.querySelector('.check-tracer');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    if (!period || !start || reduced.matches || !period.animate) return;

    // The dot belongs to the last word, so its landing point follows line wrapping.
    const dot = document.createElement('i');
    dot.className = 'thanks-dot';
    dot.setAttribute('aria-hidden', 'true');
    period.append(dot);

    const end = dot.getBoundingClientRect();
    const origin = new DOMPoint(start.cx.baseVal.value, start.cy.baseVal.value).matrixTransform(start.ownerSVGElement.getScreenCTM());
    const x = origin.x - end.x - end.width / 2;
    const y = origin.y - end.y - end.height / 2;
    const flight = dot.animate([
        {transform: 'translate(' + x + 'px,' + y + 'px)'},
        {transform: 'translate(' + x * .45 + 'px,' + (y * .65 - 18) + 'px)', offset: .48},
        {transform: 'translate(0,0)'}
    ], {delay: 600, duration: 650, easing: 'ease-in-out'});
    period.classList.add('in-flight');
    const finish = () => {
        period.classList.remove('in-flight');
        dot.remove();
        reduced.removeEventListener('change', cancel);
        window.removeEventListener('resize', cancel);
    };
    const cancel = () => flight.cancel();
    flight.onfinish = flight.oncancel = finish;
    reduced.addEventListener('change', cancel);
    window.addEventListener('resize', cancel);
})();
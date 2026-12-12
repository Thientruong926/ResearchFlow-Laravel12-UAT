<!doctype html>
<html lang="vi">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('title') · ResearchFlow</title>
    <link rel="stylesheet" href="{{ asset('css/participant.css') }}">
    <link rel="stylesheet" href="{{ asset('css/be-mam-3d.css') }}">
</head>
<body>
<a class="skip-link" href="#main">Chuyển đến nội dung</a>
<header class="site-header">
    <div class="shell header-inner">
        <a class="wordmark" href="{{ route('home') }}"><span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>ResearchFlow</a>
        @hasSection('header-actions')
            <nav aria-label="Điều hướng">@yield('header-actions')</nav>
        @endif
    </div>
</header>
<main id="main" tabindex="-1">@yield('content')</main>
<footer class="site-footer">
    <div class="shell"><span>ResearchFlow</span><span>Cổng khảo sát nghiên cứu</span>@yield('footer-actions')</div>
</footer>
<script src="{{ asset('js/be-mam-3d.js') }}" defer></script>
@stack('scripts')
</body>
</html>

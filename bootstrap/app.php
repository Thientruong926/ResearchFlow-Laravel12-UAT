<?php
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use App\Http\Middleware\PrivacyHeaders;
use App\Http\Middleware\AdminSessionMiddleware;
return Application::configure(basePath: dirname(__DIR__))
 ->withProviders([\App\Providers\ResearchServiceProvider::class])
 ->withRouting(web: __DIR__.'/../routes/google.php', commands: __DIR__.'/../routes/console.php', health: '/up')
 ->withMiddleware(function (Middleware $middleware): void {
     $middleware->trustProxies(at: '*');
     $middleware->alias(['admin.session' => AdminSessionMiddleware::class]);
     $middleware->append(PrivacyHeaders::class);
 })
 ->withExceptions(function (Exceptions $exceptions): void {
     $exceptions->dontReport([\App\Exceptions\SettingsStorageException::class]);
     $exceptions->render(function (\App\Exceptions\SettingsStorageException $error, \Illuminate\Http\Request $request) {
         if ($request->is('/', 'survey', 'survey/start', 'thank-you')) {
             return response()->view('survey.status', [
                 'heading' => 'Khảo sát tạm chưa khả dụng',
                 'detail' => 'Thông tin nghiên cứu chưa tải được. Vui lòng thử lại sau.',
             ], 503);
         }
         return response()->view('admin.settings_error', ['message' => $request->is('admin/*') ? $error->getMessage() : 'Nội dung nghiên cứu tạm thời không khả dụng. Vui lòng thử lại sau.'], 503);
     });
     $exceptions->render(function (\Symfony\Component\HttpKernel\Exception\HttpExceptionInterface $error, \Illuminate\Http\Request $request) {
         if (! $request->is('/', 'survey', 'survey/start', 'thank-you') || $request->expectsJson()) return null;

         $status = $error->getStatusCode();
         $message = match ($status) {
             404 => ['Phiếu khảo sát chưa khả dụng', 'Liên kết có thể không hợp lệ, phiếu chưa được gán hoặc đã đóng. Hãy kiểm tra lại trường và nhóm đã chọn.'],
             419 => ['Phiên khảo sát đã hết hạn', 'Hãy trở về trang giới thiệu để mở lại phiếu. Nội dung đang điền có thể cần nhập lại.'],
             429 => ['Bạn đã gửi nhiều yêu cầu liên tiếp', 'Vui lòng đợi một lát trước khi thử lại.'],
             503 => ['Khảo sát tạm chưa khả dụng', 'Hệ thống chưa thể nhận phản hồi lúc này. Vui lòng thử lại sau hoặc liên hệ nhóm nghiên cứu.'],
             default => null,
         };

         return $message ? response()->view('survey.status', ['heading'=>$message[0], 'detail'=>$message[1]], $status, $error->getHeaders()) : null;
     });
     $exceptions->respond(function (\Symfony\Component\HttpFoundation\Response $response, \Throwable $error, \Illuminate\Http\Request $request) {
         if ($response->getStatusCode() !== 500 || config('app.debug') || $request->expectsJson()
             || ! $request->is('/', 'survey', 'survey/start', 'thank-you')) {
             return $response;
         }

         return response()->view('survey.status', [
             'heading' => 'Khảo sát gặp lỗi',
             'detail' => 'Hệ thống chưa thể hoàn tất yêu cầu. Vui lòng thử lại sau hoặc liên hệ nhóm nghiên cứu.',
         ], 500, ['Cache-Control' => 'private, no-store']);
     });
     $exceptions->render(function (\Symfony\Component\HttpKernel\Exception\ConflictHttpException $error, \Illuminate\Http\Request $request) {
         if ($request->is('admin/settings/*')) return response()->view('admin.settings_error', ['message'=>$error->getMessage()], 409);
     });
 })
 ->create();

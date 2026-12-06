<?php
// Copyright (c) 2026 MC MAN. All Rights Reserved.
// Image serving endpoint: /api/image.php?file=<filename>

declare(strict_types=1);

$file = (string)($_GET['file'] ?? '');
if ($file === '' || !preg_match('/^[a-zA-Z0-9._-]+$/', $file)) {
    http_response_code(400);
    exit('Invalid file');
}

$path = __DIR__ . '/uploads/' . basename($file);
if (!is_file($path)) {
    http_response_code(404);
    exit('Not found');
}

$finfo = new finfo(FILEINFO_MIME_TYPE);
$mime = $finfo->file($path) ?: 'application/octet-stream';
if (strpos($mime, 'image/') !== 0) {
    http_response_code(403);
    exit('Forbidden');
}

header('Content-Type: ' . $mime);
header('Content-Length: ' . filesize($path));
header('Cache-Control: public, max-age=86400');
readfile($path);

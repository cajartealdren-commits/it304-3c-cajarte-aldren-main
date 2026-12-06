<?php
// Copyright (c) 2026 MC MAN. All Rights Reserved.
// Image upload endpoint: /api/upload.php
//   POST (multipart/form-data, field: "image") -> { image_path: "image.php?file=..." }

require __DIR__ . '/db.php';

session_start();
if (empty($_SESSION['user'])) {
    json_out(['error' => 'Unauthorized. Please log in.'], 401);
}
if (($_SESSION['user']['role'] ?? '') !== 'Curator') {
    json_out(['error' => 'View-only account cannot upload images'], 403);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_out(['error' => 'Method not allowed'], 405);
}

if (!isset($_FILES['image']) || !is_array($_FILES['image'])) {
    json_out(['error' => 'No image file provided'], 400);
}

$file = $_FILES['image'];
if ($file['error'] !== UPLOAD_ERR_OK) {
    $msg = $file['error'] === UPLOAD_ERR_INI_SIZE || $file['error'] === UPLOAD_ERR_FORM_SIZE
        ? 'Image exceeds maximum upload size (5 MB)'
        : 'Image upload failed';
    json_out(['error' => $msg], 400);
}

$maxBytes = 5 * 1024 * 1024; // 5 MB
if ((int)$file['size'] <= 0 || (int)$file['size'] > $maxBytes) {
    json_out(['error' => 'Image must be between 1 byte and 5 MB'], 422);
}

$finfo = new finfo(FILEINFO_MIME_TYPE);
$mime = $finfo->file($file['tmp_name']);
$allowed = [
    'image/jpeg' => 'jpg',
    'image/png' => 'png',
    'image/webp' => 'webp',
    'image/gif' => 'gif',
];

if (!isset($allowed[$mime])) {
    json_out(['error' => 'Only JPG, PNG, WEBP, or GIF images are allowed'], 422);
}

$uploadDir = __DIR__ . '/uploads';
if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true) && !is_dir($uploadDir)) {
    json_out(['error' => 'Failed to create server upload folder'], 500);
}

$filename = 'artifact_' . bin2hex(random_bytes(8)) . '.' . $allowed[$mime];
$dest = $uploadDir . '/' . $filename;

if (!move_uploaded_file($file['tmp_name'], $dest)) {
    json_out(['error' => 'Failed to save uploaded image'], 500);
}

json_out(['image_path' => 'image.php?file=' . $filename], 201);

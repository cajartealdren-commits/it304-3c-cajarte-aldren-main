<?php
// REST endpoint: /api/artifacts.php
//   GET    (?q=&category=&condition=) -> list artifacts
//   POST   {...}                      -> create artifact
//   PUT    ?id= {...}                 -> update artifact
//   DELETE ?id=                       -> delete artifact

require __DIR__ . '/db.php';

session_start();
if (empty($_SESSION['user'])) {
    json_out(['error' => 'Unauthorized. Please log in.'], 401);
}

const VALID_CONDITIONS = ['Excellent', 'Good', 'Fair', 'Needs Restoration'];

function validate_artifact(array $in): array {
    $accessionNo = trim((string)($in['accession_no'] ?? ''));
    $title = trim((string)($in['title'] ?? ''));
    $category = trim((string)($in['category'] ?? ''));
    $origin = trim((string)($in['origin'] ?? ''));
    $era = trim((string)($in['era'] ?? ''));
    $galleryLocation = trim((string)($in['gallery_location'] ?? ''));
    $conditionStatus = trim((string)($in['condition_status'] ?? 'Good'));
    $description = trim((string)($in['description'] ?? ''));
    $imagePath = trim((string)($in['image_path'] ?? ''));
    $imagePath = $imagePath === '' ? null : $imagePath;

    $rawYear = $in['acquisition_year'] ?? null;
    $acquisitionYear = null;
    if ($rawYear !== null && $rawYear !== '') {
        if (!is_numeric($rawYear)) {
            json_out(['error' => 'Acquisition year must be a valid number'], 422);
        }
        $acquisitionYear = (int)$rawYear;
        $maxYear = (int)date('Y') + 1;
        if ($acquisitionYear < 1000 || $acquisitionYear > $maxYear) {
            json_out(['error' => "Acquisition year must be between 1000 and {$maxYear}"], 422);
        }
    }

    if ($accessionNo === '' || mb_strlen($accessionNo) > 50) {
        json_out(['error' => 'Accession number is required (max 50 characters)'], 422);
    }
    if ($title === '' || mb_strlen($title) > 200) {
        json_out(['error' => 'Title is required (max 200 characters)'], 422);
    }
    if ($category === '' || mb_strlen($category) > 80) {
        json_out(['error' => 'Category is required (max 80 characters)'], 422);
    }
    if (mb_strlen($origin) > 150) {
        json_out(['error' => 'Origin must be at most 150 characters'], 422);
    }
    if (mb_strlen($era) > 100) {
        json_out(['error' => 'Era must be at most 100 characters'], 422);
    }
    if (mb_strlen($galleryLocation) > 120) {
        json_out(['error' => 'Gallery location must be at most 120 characters'], 422);
    }
    if (!in_array($conditionStatus, VALID_CONDITIONS, true)) {
        json_out(['error' => 'Invalid condition status'], 422);
    }
    if ($imagePath !== null && (!preg_match('/^image\.php\?file=[a-zA-Z0-9._-]+$/', $imagePath) || mb_strlen($imagePath) > 255)) {
        json_out(['error' => 'Invalid image path'], 422);
    }

    return [
        $accessionNo,
        $title,
        $category,
        $origin,
        $era,
        $galleryLocation,
        $conditionStatus,
        $acquisitionYear,
        $description,
        $imagePath,
    ];
}

$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? (int)$_GET['id'] : null;

if ($method !== 'GET' && ($_SESSION['user']['role'] ?? '') !== 'Curator') {
    json_out(['error' => 'View-only account cannot modify artifacts'], 403);
}

switch ($method) {
    case 'GET':
        $sql = 'SELECT id, accession_no, title, category, origin, era, gallery_location, condition_status, acquisition_year, description, image_path, created_at, updated_at FROM artifacts';
        $where = [];
        $params = [];

        $q = trim((string)($_GET['q'] ?? ''));
        if ($q !== '') {
            $where[] = '(accession_no LIKE ? OR title LIKE ? OR origin LIKE ? OR gallery_location LIKE ? OR description LIKE ?)';
            $like = '%' . $q . '%';
            array_push($params, $like, $like, $like, $like, $like);
        }

        $category = trim((string)($_GET['category'] ?? ''));
        if ($category !== '' && $category !== 'All') {
            $where[] = 'category = ?';
            $params[] = $category;
        }

        $condition = trim((string)($_GET['condition'] ?? ''));
        if ($condition !== '' && $condition !== 'All') {
            $where[] = 'condition_status = ?';
            $params[] = $condition;
        }

        if ($where) {
            $sql .= ' WHERE ' . implode(' AND ', $where);
        }
        $sql .= ' ORDER BY id DESC';

        $stmt = db()->prepare($sql);
        $stmt->execute($params);
        json_out($stmt->fetchAll());

    case 'POST':
        $fields = validate_artifact(json_in());
        try {
            $stmt = db()->prepare(
                'INSERT INTO artifacts (accession_no, title, category, origin, era, gallery_location, condition_status, acquisition_year, description, image_path)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute($fields);
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') {
                json_out(['error' => 'Accession number already exists'], 409);
            }
            throw $e;
        }
        json_out(['id' => (int)db()->lastInsertId()], 201);

    case 'PUT':
        if (!$id) {
            json_out(['error' => 'Missing id'], 400);
        }
        $fields = validate_artifact(json_in());
        $fields[] = $id;
        try {
            $stmt = db()->prepare(
                'UPDATE artifacts
                 SET accession_no = ?, title = ?, category = ?, origin = ?, era = ?, gallery_location = ?, condition_status = ?, acquisition_year = ?, description = ?, image_path = ?
                 WHERE id = ?'
            );
            $stmt->execute($fields);
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') {
                json_out(['error' => 'Accession number already exists'], 409);
            }
            throw $e;
        }
        if ($stmt->rowCount() === 0) {
            $check = db()->prepare('SELECT id FROM artifacts WHERE id = ?');
            $check->execute([$id]);
            if (!$check->fetch()) {
                json_out(['error' => 'Artifact not found'], 404);
            }
        }
        json_out(['ok' => true]);

    case 'DELETE':
        if (!$id) {
            json_out(['error' => 'Missing id'], 400);
        }
        $stmt = db()->prepare('DELETE FROM artifacts WHERE id = ?');
        $stmt->execute([$id]);
        json_out(['ok' => true]);

    default:
        json_out(['error' => 'Method not allowed'], 405);
}

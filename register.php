<?php
session_start();

if (!empty($_SESSION['user'])) {
    header('Location: index.php');
    exit;
}

if (empty($_SESSION['csrf'])) {
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
}

$errors = [];
$name = '';
$email = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!hash_equals($_SESSION['csrf'], $_POST['csrf'] ?? '')) {
        $errors[] = 'Invalid session token. Please refresh and try again.';
    }

    $name     = trim($_POST['name'] ?? '');
    $email    = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';
    $confirm  = $_POST['confirm'] ?? '';

    if (mb_strlen($name) < 2 || mb_strlen($name) > 100) {
        $errors[] = 'Name must be between 2 and 100 characters.';
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Enter a valid email address.';
    }
    if (strlen($password) < 8) {
        $errors[] = 'Password must be at least 8 characters.';
    }
    if ($password !== $confirm) {
        $errors[] = 'Passwords do not match.';
    }

    if (!$errors) {
        require __DIR__ . '/database.php';

        if (!$pdo) {
            $errors[] = $dbError ?: 'Database connection failed.';
        } else {
            try {
                $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ?');
                $stmt->execute([$email]);

                if ($stmt->fetch()) {
                    $errors[] = 'An account with that email already exists.';
                } else {
                    $stmt = $pdo->prepare('INSERT INTO users (`name`, email, password_hash) VALUES (?, ?, ?)');
                    $stmt->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT)]);

                    unset($_SESSION['csrf']);
                    header('Location: login.php?registered=1');
                    exit;
                }
            } catch (PDOException $e) {
                $errors[] = 'Could not create your account right now. Please try again.';
            }
        }
    }
}

require __DIR__ . '/views/register_view.php';

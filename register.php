<?php
 session_start();
 require 'database.php';

  //if registered go to main page
 if(!empty($_SESSION['user_id'])){
    header('Location: index.php');
    exit;
 }

 $error = [];
 $username = '';
 $email = '';

 //csrf token create
if (empty($_SESSION['csrf'])) {
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
}

if($_SERVER['REQUEST_METHOD'] === 'POST'){
    $username = trim($_POST['username'] ?? '');
    $email = trim($_POST['email']);
    $password = $_POST['password'] ?? '';
    $confirm  = $_POST['confirm'] ?? '';
}

 if (!hash_equals($_SESSION['csrf'], $_POST['csrf'] ?? '')) {
        $errors[] = 'Invalid request';
    }
    if ($username === '' || mb_strlen($username) > 100) {
        $errors[] = 'Eneter your name.';
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 100) {
        $errors[] = 'Enter valid e-mail.';
    }
    if (strlen($password) < 8) {
        $errors[] = 'Password should conatin min 8 symbols';
    }
    if ($password !== $confirm) {
        $errors[] = 'Passwords do not match';
    }

 if (!$errors) {
        try {
            $hash = password_hash($password, PASSWORD_DEFAULT);
            $stmt = $pdo->prepare(
                'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)'
            );
            $stmt->execute([$username, $email, $hash]);

            session_regenerate_id(true);
            $_SESSION['user_id'] = (int) $pdo->lastInsertId();
            header('Location: index.php');
            exit;
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') {
                $errors[] = 'This e-mail is registered';
            } else {
                $errors[] = 'Error. Please try again later';
            }
        }
    }   
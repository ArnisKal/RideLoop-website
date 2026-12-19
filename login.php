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
$email = '';
$justRegistered = isset($_GET['registered']) && $_GET['registered'] === '1';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!hash_equals($_SESSION['csrf'], $_POST['csrf'] ?? '')) {
        $errors[] = 'Invalid session token. Please refresh and try again.';
    }

    $email    = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Enter a valid email address.';
    }
    if ($password === '') {
        $errors[] = 'Enter your password.';
    }

    if (!$errors) {
        require __DIR__ . '/database.php';

        if (!$pdo) {
            $errors[] = $dbError ?: 'Database connection failed.';
        } else {
            try {
                $stmt = $pdo->prepare('SELECT id, `name`, email, password_hash, `role` FROM users WHERE email = ?');
                $stmt->execute([$email]);
                $user = $stmt->fetch();

                if (!$user || !password_verify($password, $user['password_hash'])) {
                    $errors[] = 'Incorrect email or password.';
                } else {
                    session_regenerate_id(true);
                    $_SESSION['user'] = [
                        'id'    => (int)$user['id'],
                        'name'  => $user['name'],
                        'email' => $user['email'],
                        'role'  => $user['role'] ?? 'user',
                    ];
                    unset($_SESSION['csrf']);
                    header('Location: rent.php');
                    exit;
                }
            } catch (PDOException $e) {
                $errors[] = 'Could not sign you in right now. Please try again.';
            }
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Log in | RideLoop</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="style.css">
    <script src="mode.js"></script>
</head>
<body class="auth_body">

    <header class="auth_top_bar">
        <a href="index.php" class="brand_link">
            <span class="brand_mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="6.5" cy="16.5" r="3.5"/><circle cx="17.5" cy="16.5" r="3.5"/>
                    <path d="M6.5 16.5 10.5 8h4l3 8.5M10.5 8l2 8.5H6.5M14.5 8l-1-3h-2.5"/>
                </svg>
            </span>
            <span>RideLoop</span>
        </a>

        <div class="header_right">
            <a href="rent.php" class="btn btn_sm btn_secondary">Browse map</a>
            <button type="button" class="icon_btn" data-theme-toggle aria-label="Switch to dark mode" aria-pressed="false">
                <svg class="theme_moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
                <svg class="theme_sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>
            </button>
        </div>
    </header>

    <main class="auth">
        <form class="auth_card" method="POST" action="login.php" novalidate>
            <div class="auth_head">
                <h1>Welcome back</h1>
                <p class="auth_sub">Log in to manage your rides and favorite stations.</p>
            </div>

            <?php if ($justRegistered): ?>
                <div class="notice_success" role="status">
                    Account created successfully! Log in below to start riding.
                </div>
            <?php endif; ?>

            <?php if ($errors): ?>
                <ul class="errors" role="alert">
                    <?php foreach ($errors as $err): ?>
                        <li><?= htmlspecialchars($err) ?></li>
                    <?php endforeach; ?>
                </ul>
            <?php endif; ?>

            <input type="hidden" name="csrf" value="<?= htmlspecialchars($_SESSION['csrf']) ?>">

            <label class="field">
                <span class="field_label">Email address</span>
                <input type="email" name="email" autocomplete="email"
                       placeholder="you@example.com" value="<?= htmlspecialchars($email) ?>" required>
            </label>

            <label class="field">
                <span class="field_label">Password</span>
                <span class="input_wrap">
                    <input type="password" name="password" class="has_toggle"
                           autocomplete="current-password" placeholder="Your password" required>
                    <button type="button" class="pw_toggle" data-pw-toggle aria-label="Show password" aria-pressed="false">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                    </button>
                </span>
            </label>

            <button type="submit" class="btn btn_primary auth_btn">Log in</button>

            <p class="auth_switch">New to RideLoop? <a href="register.php">Create an account</a></p>
        </form>
    </main>

</body>
</html>

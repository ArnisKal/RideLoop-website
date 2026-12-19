<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Register | RideLoop</title>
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
        <form class="auth_card" method="POST" action="register.php" novalidate>
            <div class="auth_head">
                <h1>Create your account</h1>
                <p class="auth_sub">Unlock bikes across 8 European cities in seconds.</p>
            </div>

            <?php if (!empty($errors)): ?>
                <ul class="errors" role="alert">
                    <?php foreach ($errors as $err): ?>
                        <li><?= htmlspecialchars($err) ?></li>
                    <?php endforeach; ?>
                </ul>
            <?php endif; ?>

            <input type="hidden" name="csrf" value="<?= htmlspecialchars($_SESSION['csrf'] ?? '') ?>">

            <label class="field">
                <span class="field_label">Full name</span>
                <input type="text" name="name" autocomplete="name"
                       placeholder="Jane Doe" value="<?= htmlspecialchars($name ?? '') ?>" required>
            </label>

            <label class="field">
                <span class="field_label">Email address</span>
                <input type="email" name="email" autocomplete="email"
                       placeholder="you@example.com" value="<?= htmlspecialchars($email ?? '') ?>" required>
            </label>

            <label class="field">
                <span class="field_label">Password</span>
                <span class="input_wrap">
                    <input type="password" id="regPassword" name="password" class="has_toggle"
                           autocomplete="new-password" placeholder="At least 8 characters" minlength="8" required>
                    <button type="button" class="pw_toggle" data-pw-toggle aria-label="Show password" aria-pressed="false">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                    </button>
                </span>
                <div class="pw_strength" id="pwStrength" data-level="0" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
                <span class="pw_hint" id="pwHint">Use at least 8 characters</span>
            </label>

            <label class="field">
                <span class="field_label">Confirm password</span>
                <span class="input_wrap">
                    <input type="password" name="confirm" class="has_toggle"
                           autocomplete="new-password" placeholder="Repeat your password" minlength="8" required>
                    <button type="button" class="pw_toggle" data-pw-toggle aria-label="Show password" aria-pressed="false">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                    </button>
                </span>
            </label>

            <button type="submit" class="btn btn_primary auth_btn">Create account</button>

            <p class="auth_switch">Already have an account? <a href="login.php">Log in</a></p>
        </form>
    </main>

</body>
</html>

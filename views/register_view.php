<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Register | RideLoop</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="auth.css">
</head>
<body class="auth_body">
    <main class="auth">
        <form class="auth_card" method="POST" action="register.php">
            <a class="auth_brand" href="index.php">RideLoop</a>

            <h1>Create your account</h1>
            <p class="auth_sub">Rent a bike in any city in under a minute.</p>

            <?php if ($errors): ?>
                <ul class="errors" role="alert">
                    <?php foreach ($errors as $err): ?>
                        <li><?= htmlspecialchars($err) ?></li>
                    <?php endforeach; ?>
                </ul>
            <?php endif; ?>

            <input type="hidden" name="csrf" value="<?= htmlspecialchars($_SESSION['csrf']) ?>">

            <label class="field">
                <span>Name</span>
                <input type="text" name="name" autocomplete="name"
                       placeholder="Your name" value="<?= htmlspecialchars($name) ?>" required>
            </label>

            <label class="field">
                <span>Email</span>
                <input type="email" name="email" autocomplete="email"
                       placeholder="you@example.com" value="<?= htmlspecialchars($email) ?>" required>
            </label>

            <label class="field">
                <span>Password</span>
                <input type="password" name="password" autocomplete="new-password"
                       placeholder="At least 8 characters" minlength="8" required>
            </label>

            <label class="field">
                <span>Confirm password</span>
                <input type="password" name="confirm" autocomplete="new-password"
                       placeholder="Repeat your password" minlength="8" required>
            </label>

            <button type="submit" class="auth_btn">Create account</button>

            <p class="auth_switch">Already have an account? <a href="login.php">Log in</a></p>
        </form>
    </main>
</body>
</html>
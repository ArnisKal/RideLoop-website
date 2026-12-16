<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>RideLoop</title>
    <link rel="stylesheet" href="style.css">
   <script src="city.js" defer></script>
    <script src="mode.js"></script>
    <script src="hero.js" defer></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&display=swap" rel="stylesheet">
</head>
<body>
    <header class="header">
        <div class="header_main">
            <span class="menu_icon">
                <img src="images/three.png" alt="burger">
            </span>
            <h1>RideLoop</h1>
        </div>

        <div></div>

        <?php
            $json = file_get_contents("https://ipwho.is/" . $_SERVER['REMOTE_ADDR']);
            $data = json_decode($json, true);
            $city = ($data['success'] ?? false) ? $data['city'] : 'Unknown';
        ?>
            <span class="city">
                <img src="images/location.gif" alt="city" width="25">
                <span id="city">Locating…</span>
            </span>
        <div class="right_btns">
           <button type="button" class="lang_btn" id="langBtn" aria-haspopup="dialog">
                <img src="https://flagcdn.com/w40/lv.png" alt="" id="langFlag">
                <span id="langCode">LV</span>
            </button>

            <button type="button" class="nav_item" data-theme-toggle aria-label="Dark mode">
                <img src="images/dark.png" alt="" class="theme_moon">
                <img src="images/light.png" alt="" class="theme_sun">
            </button>

            <a href="rent.php">
                <img src="images/map.png" alt="MAP">
            </a>

            <button>
                <img src="images/user.png" alt="USER">
            </button>
        </div>
    </header>

<div class="hero_wrap">
    <section class="hero" id="hero">
        <img src="images/bikeimage.jpg" alt="" class="hero_img">
        <div class="hero_content">
            <h1>Rent your bikes around the country!</h1>
            <p>Freedom to travel around the world</p>
            <a href="rent.php" class="hero_btn">Find a bike</a>
        </div>
    </section>
</div>

<section class="info">
    <div class="info_card">
        <img src="images/location.gif" alt="">
        <h3>Many stations</h3>
        <p>Pick up and drop off bikes in every major city.</p>
    </div>

    <div class="info_card">
        <img src="images/bike.gif" alt="">
        <h3>Bikes for everyone</h3>
        <p>City, mountain and electric bikes for any ride.</p>
    </div>

    <div class="info_card">
        <img src="images/money.gif" alt="">
        <h3>Fair prices</h3>
        <p>Pay by the hour or by the day, with no hidden fees.</p>
    </div>
</section>

<section class="services">
    <h1>Our services</h1>

    <article class="service_card">
        <h3>Rent a bike</h3>
        <p>City, mountain and electric bikes for any ride.</p>
        <a href="rent.php" class="service_btn">Find a bike</a>
    </article>
</section>  

<footer class="footer">
    <div class="footer_inner">
        <div class="footer_brand">
            <h2>RideLoop</h2>
            <p>Freedom to travel around the world.</p>
        </div>

        <nav class="footer_col" aria-label="Rent">
            <h4>Rent</h4>
            <a href="#">Find a bike</a>
            <a href="#">Stations</a>
            <a href="#">Prices</a>
        </nav>

        <nav class="footer_col" aria-label="Account">
            <h4>Account</h4>
            <a href="register.php">Register</a>
            <a href="login.php">Log in</a>
        </nav>
    </div>

    <div class="footer_bottom">
        <span>© <?= date('Y') ?> RideLoop. All rights reserved.</span>
    </div>
</footer>


<div class="region_backdrop" id="regionBackdrop"></div>

<div class="region_modal" id="regionModal" role="dialog" aria-modal="true" aria-label="Choose region" aria-hidden="true">
    <div class="region_top">
        <input type="search" id="regionSearch" placeholder="Search region" autocomplete="off">
        <button type="button" class="region_close" id="regionClose" aria-label="Close">&times;</button>
    </div>
    <div class="region_list" id="regionList"></div>

    <button type="button" class="theme_fab" data-theme-toggle aria-label="Dark mode">
        <img src="images/dark.png" alt="" class="theme_moon">
        <img src="images/light.png" alt="" class="theme_sun">
    </button>
</div>



</body>
</html>
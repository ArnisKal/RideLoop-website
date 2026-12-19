<?php

$host = getenv('RIDELOOP_DB_HOST') ?: 'localhost';
$dbname = getenv('RIDELOOP_DB_NAME') ?: 'RideLoop';
$dbuser = getenv('RIDELOOP_DB_USER') ?: 'root';
$password = getenv('RIDELOOP_DB_PASS') ?: '';

$pdo = null;
$dbError = null;

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8mb4",
        $dbuser,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]
    );
} catch (PDOException $e) {
    $dbError = 'Unable to connect to the database right now. Please try again later.';
}

<?php
/**
 * PSR-4 автозагрузчик для плагина Impuls Guides
 *
 * @package Impuls_Guides\Includes
 */

declare(strict_types=1);

namespace Impuls_Guides\Includes;

final class Autoloader {
    private string $prefix;
    private string $baseDir;

    public function __construct(string $prefix, string $baseDir) {
        $this->prefix  = rtrim($prefix, '\\') . '\\';
        $this->baseDir = rtrim($baseDir, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR;
    }

    public function register(): void {
        spl_autoload_register([$this, 'loadClass']);
    }

    private function loadClass(string $class): void {
        if (strncmp($this->prefix, $class, strlen($this->prefix)) !== 0) {
            return;
        }
        $relative = substr($class, strlen($this->prefix));
        $file     = $this->baseDir . str_replace('\\', DIRECTORY_SEPARATOR, $relative) . '.php';
        if (is_readable($file)) {
            require $file;
        }
    }
}

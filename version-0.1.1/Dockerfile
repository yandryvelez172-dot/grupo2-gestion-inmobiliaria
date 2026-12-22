FROM php:8.3-apache

RUN apt-get update \
    && apt-get install -y --no-install-recommends libpq-dev libonig-dev \
    && docker-php-ext-install pdo_pgsql mbstring \
    && a2enmod rewrite headers \
    && rm -rf /var/lib/apt/lists/*

RUN { \
        echo '<Directory /var/www/html>'; \
        echo '    Options -Indexes'; \
        echo '    AllowOverride All'; \
        echo '</Directory>'; \
        echo '<Directory /var/www/html/server/storage>'; \
        echo '    Require all denied'; \
        echo '</Directory>'; \
        echo '<FilesMatch "^\.(env|git).*$">'; \
        echo '    Require all denied'; \
        echo '</FilesMatch>'; \
    } > /etc/apache2/conf-available/app-security.conf \
    && a2enconf app-security

RUN { \
        echo 'upload_max_filesize = 10M'; \
        echo 'post_max_size = 12M'; \
        echo 'memory_limit = 128M'; \
        echo 'date.timezone = America/Guayaquil'; \
    } > /usr/local/etc/php/conf.d/app.ini

WORKDIR /var/www/html

COPY . /var/www/html

RUN mkdir -p /var/www/html/server/storage/documentos/contratos \
             /var/www/html/server/storage/documentos/comprobantes \
             /var/www/html/server/storage/documentos/actas \
    && chown -R www-data:www-data /var/www/html/server/storage \
    && chmod -R 750 /var/www/html/server/storage

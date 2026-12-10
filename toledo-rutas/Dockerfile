FROM wordpress:6.8-apache

LABEL org.opencontainers.image.title="TuRutaToledo"
LABEL org.opencontainers.image.description="Portal turistico interactivo de Toledo"
LABEL org.opencontainers.image.source="https://github.com/PIMA-VS2ASIR/PIMA-VS2ASIR"

# Incorporar el plugin de mapas y rutas
COPY --chown=www-data:www-data wordpress/ \
    /usr/src/wordpress/wp-content/plugins/toledo-rutas/

# Incorporar el plugin del portal
COPY --chown=www-data:www-data turutatoledo-portal/ \
    /usr/src/wordpress/wp-content/plugins/turutatoledo-portal/
FROM nginx:alpine

LABEL maintainer="sandseb123"
LABEL description="FirePath-Core — local-first FIRE calculator"

COPY fire_calculator.html /usr/share/nginx/html/index.html

# Security: run as non-root, drop capabilities
RUN chown -R nginx:nginx /usr/share/nginx/html && \
    chmod -R 555 /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://localhost/ || exit 1

USER nginx

FROM nginx:1.27-alpine

LABEL org.opencontainers.image.title="CinePulse Movie Ticket Hub"
LABEL org.opencontainers.image.description="Movie ticket booking site for Pakistani, Indian and Hollywood films, priced in PKR"
LABEL org.opencontainers.image.version="1.0.0"

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html styles.css script.js /usr/share/nginx/html/
COPY images/ /usr/share/nginx/html/images/

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1/ || exit 1

CMD ["nginx", "-g", "daemon off;"]

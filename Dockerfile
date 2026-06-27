# Runtime only: serve pre-built dist
FROM nginx:stable-alpine
COPY dist /usr/share/nginx/html

# Use 11218 instead of 80
RUN rm -f /etc/nginx/conf.d/default.conf && \
    printf 'server {\n    listen 11218;\n    server_name _;\n    root /usr/share/nginx/html;\n    index index.html;\n\n    location / {\n        try_files $uri $uri/ /index.html;\n    }\n\n    location ~* \\.(?:css|js|jpg|jpeg|png|gif|ico|svg|woff2?|ttf|eot)$ {\n        expires 7d;\n        access_log off;\n    }\n}\n' > /etc/nginx/conf.d/app.conf

EXPOSE 11218
CMD ["nginx", "-g", "daemon off;"]

FROM node:20-alpine

WORKDIR /app

# Copy workspace root package files
COPY packages/resourcealloc-web/package*.json ./

RUN npm install

COPY packages/resourcealloc-web/ .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

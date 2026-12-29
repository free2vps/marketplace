FROM node:22-alpine

# The upstream demo and its yarn.lock are pinned, not pulled from a moving branch.
ARG DEMO_COMMIT=bf30865c30ae8b22c8f7779200308b297c396d63
WORKDIR /opt/demo
RUN wget -qO /tmp/demo.tar.gz "https://codeload.github.com/Tech-Labi/medusa2-marketplace-demo/tar.gz/${DEMO_COMMIT}" \
    && tar -xzf /tmp/demo.tar.gz --strip-components=1 \
    && rm /tmp/demo.tar.gz
WORKDIR /opt/demo/medusa-marketplace-demo
RUN yarn install --frozen-lockfile
CMD ["sh", "-c", "npx medusa db:migrate && yarn dev"]

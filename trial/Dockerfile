FROM alpine:3.20
COPY what.txt /what.txt
ARG APP_BUILD=
ENV APP_BUILD=${APP_BUILD}
CMD ["sh","-c","echo $APP_BUILD; cat /what.txt"]

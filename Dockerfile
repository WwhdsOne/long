FROM scratch AS room
WORKDIR /room
COPY long-room /long-room
USER 65532:65532
ENTRYPOINT ["/long-room"]

FROM scratch AS gateway
WORKDIR /app
COPY ca-certificates.crt /etc/ssl/certs/ca-certificates.crt
COPY Shanghai /usr/share/zoneinfo/Asia/Shanghai
COPY long ./long
USER 65532:65532
EXPOSE 16002
ENTRYPOINT ["./long"]

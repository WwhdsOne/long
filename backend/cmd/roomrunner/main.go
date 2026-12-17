package main

import (
	"flag"
	"google.golang.org/grpc"
	"log"
	"long/internal/roompb"
	"long/internal/roomrunner"
	"net"
	"os"
	"path/filepath"
)

func main() {
	root := flag.String("root", "/run/long-rooms", "宿主机运行目录")
	image := flag.String("image", "", "固定的房间镜像摘要")
	limit := flag.Int("limit", 6, "可同时启动的房间数")
	flag.Parse()
	runner, err := roomrunner.New(*root, *image, *limit)
	if err != nil {
		log.Fatal(err)
	}
	if err = os.MkdirAll(*root, 0755); err != nil {
		log.Fatal(err)
	}
	// 代理只能挂载 battle 子目录。控制套接字与执行器不暴露给它。
	battle := filepath.Join(*root, "battle")
	if err = os.Mkdir(battle, 0755); err != nil && !os.IsExist(err) {
		log.Fatal(err)
	}
	if info, e := os.Lstat(battle); e != nil || !info.IsDir() {
		log.Fatal("战斗套接字目录无效")
	}
	if err = os.Chmod(battle, 0755); err != nil {
		log.Fatal(err)
	}
	socket := filepath.Join(*root, "runner.sock")
	if info, e := os.Lstat(socket); e == nil && info.Mode()&os.ModeSocket != 0 {
		if conn, e := net.Dial("unix", socket); e == nil {
			_ = conn.Close()
			log.Fatal("已有房间执行器运行")
		}
		if e = os.Remove(socket); e != nil {
			log.Fatal(e)
		}
	}
	listener, err := net.Listen("unix", socket)
	if err != nil {
		log.Fatal(err)
	}
	defer listener.Close()
	if err = os.Chmod(socket, 0600); err != nil {
		log.Fatal(err)
	}
	if err = os.Chown(socket, roomrunner.UID, roomrunner.UID); err != nil {
		log.Fatal(err)
	}
	server := grpc.NewServer(grpc.MaxRecvMsgSize(1024), grpc.MaxConcurrentStreams(8))
	roompb.RegisterRunnerServer(server, runner)
	if err = server.Serve(listener); err != nil {
		log.Fatal(err)
	}
}

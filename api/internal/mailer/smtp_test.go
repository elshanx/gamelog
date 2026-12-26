package mailer

import (
	"bufio"
	"context"
	"net"
	"strings"
	"testing"
	"time"
)

func fakeServer(t *testing.T, hangUpOnQuit bool) (string, <-chan string) {
	t.Helper()
	listener, err := net.Listen("tcp", "0.0.0.0:0")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { listener.Close() })
	received := make(chan string, 1)
	go func() {
		conn, err := listener.Accept()
		if err != nil {
			return
		}
		defer conn.Close()
		var transcript strings.Builder
		reader := bufio.NewScanner(conn)
		reply := func(line string) { conn.Write([]byte(line + "\r\n")) }
		reply("220 fake")
		for reading := false; reader.Scan(); {
			line := reader.Text()
			transcript.WriteString(line + "\n")
			switch {
			case reading && line == ".":
				reading = false
				reply("250 ok")
			case reading:
			case line == "DATA":
				reading = true
				reply("354 go")
			case line == "QUIT":
				if !hangUpOnQuit {
					reply("221 bye")
				}
				received <- transcript.String()
				return
			default:
				reply("250 ok")
			}
		}
		received <- transcript.String()
	}()
	_, port, err := net.SplitHostPort(listener.Addr().String())
	if err != nil {
		t.Fatal(err)
	}
	return port, received
}

func send(t *testing.T, host, to string) (string, error) {
	t.Helper()
	port, received := fakeServer(t, false)
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	sender := SMTP{Host: host, Port: port, From: "gamelog <no-reply@example.com>"}
	if err := sender.Send(ctx, to, "Reset", "open\nthis"); err != nil {
		return "", err
	}
	return <-received, nil
}

func TestSendDeliversAMessage(t *testing.T) {
	transcript, err := send(t, "127.0.0.1", "player@example.com")
	if err != nil {
		t.Fatal(err)
	}
	for _, want := range []string{"RCPT TO:<player@example.com>", "To: <player@example.com>", "Subject: Reset", "Message-ID: <", "@example.com>", "open\nthis"} {
		if !strings.Contains(transcript, want) {
			t.Errorf("transcript is missing %q:\n%s", want, transcript)
		}
	}
}

func TestSendRefusesExtraRecipientsAndPlainTextToRemoteHosts(t *testing.T) {
	for _, to := range []string{"a@example.com,b@example.com", "a@example.com>\r\nRCPT TO:<b@example.com", "Name <a@example.com>"} {
		if _, err := send(t, "127.0.0.1", to); err == nil {
			t.Errorf("sent to %q", to)
		}
	}
	_, err := send(t, "0.0.0.0", "player@example.com")
	if err == nil || !strings.Contains(err.Error(), "STARTTLS") {
		t.Errorf("err = %v, want STARTTLS refusal", err)
	}
}

func TestSendSucceedsWhenTheServerHangsUpAfterAcceptingTheMessage(t *testing.T) {
	port, _ := fakeServer(t, true)
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	err := SMTP{Host: "127.0.0.1", Port: port, From: "no-reply@example.com"}.Send(ctx, "player@example.com", "Reset", "link")

	if err != nil {
		t.Errorf("err = %v", err)
	}
}

struct Packet {
  unsigned flags : 3;
  union {
    int code;
    char *message;
  } payload;
  void (*notify)(
      int status);
};
extern int packet_count;
#if FEATURE
#ifdef DEBUG
static const int packet_sizes[] = {
  1024, 2048
};
#else
int
default_size;
#endif
#endif
void reset(void) {
  static int local_count;
  struct {
    int hidden;
  } local;
  packet_count = 0;
}

enum PacketMode {
  PACKET_NONE,
  PACKET_READ = 1 << 0,
#ifdef WRITABLE
  PACKET_WRITE =
      1 << 1,
#endif
};
void consume(void) {
  enum {
    LOCAL_ONLY = 3
  };
}

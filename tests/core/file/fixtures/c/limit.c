#include "limit.h"
/* Clip both ends
   before conversion. */
int limit(int value) {
    if (value < 0) return 0; // underflow
    return value > 255 ? 255 : value;
}

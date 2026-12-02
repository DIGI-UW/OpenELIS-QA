#!/usr/bin/env python3
"""Send one GeneXpert-style ASTM (LIS01-A) result to an OpenELIS Analyzer Bridge listener.

Usage: send-genexpert-astm.py <host> <port> <accession> <call> [last] [first] [sender]
  call   the MTB call text, e.g. "MTB NOT DETECTED" or "MTB DETECTED MEDIUM"
  last, first   patient names as on the order (default QARuntime Rval); a mismatch makes the
                review page ask for a note
  sender  H-record sender name (default OE2-TEST-GENEXPERT, analyzer 2 on testing)

On testing the Bridge's GeneXpert listener is published on 12000; run this on the server:
  ssh ubuntu@testing.openelis-global.org 'python3 - 127.0.0.1 12000 2600043P "MTB NOT DETECTED"' < send-genexpert-astm.py
Used for OGC-1740 (tests/analyzer-coded-fallback.spec.ts). No credentials involved.
"""
import socket
import sys
import time

host, port, acc, call = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
last = sys.argv[5] if len(sys.argv) > 5 else 'QARuntime'
first = sys.argv[6] if len(sys.argv) > 6 else 'Rval'
sender = sys.argv[7] if len(sys.argv) > 7 else 'OE2-TEST-GENEXPERT'
ts = time.strftime('%Y%m%d%H%M%S')
records = [
    f"H|@^\\|QA{ts}||{sender}^GeneXpert^6.3|||||LIS||P|1394-97|{ts}",
    f"P|1||||{last}^{first}",
    f"O|1|{acc}||^^^MTB-RIF|R|{ts}|||||||||ORH||||||||||F",
    f"R|1|^MTB-RIF^^MTB^Xpert MTB-RIF Assay G4^1^MTB^|{call}^|||||F||QA|{ts}|{ts}|CepheidVM-PC^1^2^3^00500^20271226",
    "L|1|N",
]
s = socket.create_connection((host, port), timeout=15)
s.sendall(b'\x05')
print('ENQ ->', s.recv(16))
for i, rec in enumerate(records):
    body = (str((i + 1) % 8) + rec + '\r').encode('latin-1') + b'\x03'
    s.sendall(b'\x02' + body + ('%02X' % (sum(body) % 256)).encode() + b'\r\n')
    print(rec[:40], '->', s.recv(16))
s.sendall(b'\x04')
time.sleep(1)
s.close()

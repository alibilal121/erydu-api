#!/usr/bin/env python3
from pathlib import Path
import subprocess, sys
root=Path(__file__).resolve().parent
subprocess.run([sys.executable,str(root.parent/'chapter2'/'gen.py'),'01',str(root)],check=True)

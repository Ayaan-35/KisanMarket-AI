#!/usr/bin/env python3
"""
KisanMarket AI - Production Backend API Entry Point
Run with: python main.py
Or: uvicorn main:app --host 0.0.0.0 --port 8001 --reload
"""

import uvicorn
from workhim import app

if __name__ == "__main__":
    uvicorn.run(
        "workhim:app",
        host="0.0.0.0",
        port=8001,
        reload=True,
        log_level="info"
    )
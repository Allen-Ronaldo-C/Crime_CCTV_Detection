import hashlib
import cv2
import numpy as np

def compute_sha256(path):
    sha = hashlib.sha256()
    with open(path, "rb") as f:
        while chunk := f.read(8192):
            sha.update(chunk)
    return sha.hexdigest()

def detect_clothing_color(frame, box):
    x1, y1, x2, y2 = map(int, box)
    roi = frame[y1:y2, x1:x2]
    if roi.size == 0:
        return "unknown"

    avg = np.mean(roi.reshape(-1, 3), axis=0)

    if avg[2] > avg[1] and avg[2] > avg[0]:
        return "red"
    if avg[1] > avg[2] and avg[1] > avg[0]:
        return "green"
    if avg[0] > avg[1] and avg[0] > avg[2]:
        return "blue"
    return "unknown"

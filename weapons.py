from ultralytics import YOLO

# YOLOv8 pretrained (guns/knives partially covered via COCO)
model = YOLO("yolov8n.pt")

WEAPON_CLASSES = ["knife", "gun", "pistol", "rifle"]

def detect_weapons(frame, frame_no):
    results = model(frame, conf=0.4, verbose=False)
    detections = []

    for r in results:
        for box in r.boxes:
            cls = int(box.cls[0])
            label = model.names[cls].lower()

            if any(w in label for w in WEAPON_CLASSES):
                detections.append({
                    "type": label,
                    "frame": frame_no,
                    "confidence": float(box.conf[0])
                })

    return detections
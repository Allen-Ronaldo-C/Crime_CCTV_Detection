import cv2
from ultralytics import YOLO
from enchancement import enhance_frame
from weapons import detect_weapons
from utils import detect_clothing_color

person_model = YOLO("yolov8n.pt")

def analyze_video(video_path):
    cap = cv2.VideoCapture(video_path)

    persons = []
    weapons = []
    frame_no = 0

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break

        frame_no += 1
        frame = enhance_frame(frame)

        # PERSON DETECTION
        results = person_model(frame, conf=0.4, verbose=False)

        for r in results:
            for box in r.boxes:
                cls = int(box.cls[0])
                if person_model.names[cls] == "person":
                    x1, y1, x2, y2 = box.xyxy[0]
                    color = detect_clothing_color(frame, (x1,y1,x2,y2))

                    persons.append({
                        "frame": frame_no,
                        "color": color
                    })

        # WEAPON DETECTION
        weapons.extend(detect_weapons(frame, frame_no))

    cap.release()

    return {
        "persons": persons,
        "weapons": weapons
    }

import cv2

sr = cv2.dnn_superres.DnnSuperResImpl_create()
SR_ENABLED = False

try:
    sr.readModel("models/ESPCN_x2.pb")
    sr.setModel("espcn", 2)
    SR_ENABLED = True
except:
    pass

def super_resolve(frame):
    if frame is None or not SR_ENABLED:
        return frame
    try:
        return sr.upsample(frame)
    except:
        return frame

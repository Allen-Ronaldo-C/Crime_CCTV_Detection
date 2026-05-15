import torch
import torchvision.transforms as T
from torchvision.models import resnet18
import numpy as np

model = resnet18(pretrained=True)
model.fc = torch.nn.Identity()
model.eval()

transform = T.Compose([
    T.ToPILImage(),
    T.Resize((256, 128)),
    T.ToTensor(),
    T.Normalize([0.485,0.456,0.406],[0.229,0.224,0.225])
])

def extract_embedding(crop):
    tensor = transform(crop).unsqueeze(0)
    with torch.no_grad():
        emb = model(tensor)
    return emb.numpy().flatten()

def cosine(a, b):
    return np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))

def match_persons(persons, threshold=0.85):
    identities = []
    pid = 1

    for p in persons:
        matched = False
        for ident in identities:
            if cosine(p["embedding"], ident["embedding"]) > threshold:
                ident["frames"].append(p["frame"])
                ident["videos"].add(p["video"])
                matched = True
                break
        if not matched:
            identities.append({
                "person_id": pid,
                "embedding": p["embedding"],
                "frames": [p["frame"]],
                "videos": {p["video"]},
                "color": p["color"]
            })
            pid += 1

    return identities

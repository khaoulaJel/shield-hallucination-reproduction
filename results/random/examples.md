# Random examples with supplied captions

These are the middle rows from the relevant paired outcome and label groups in original question order. All six images were inspected. Correctness follows the released POPE labels. The notes below indicate where the image review could not independently resolve the queried object. The authors' captions are shown as JSON strings so blank lines and unfinished sentences remain visible. SHIELD processes these captions with the released caption code. Vanilla uses the question and image. [Selection rule and paired counts](paired-errors.md) · [Pinned caption file](https://github.com/hukcc/SHIELD/blob/0a60786da6a6e52c15babc9501984df7eb05a166/experiments/first_cap/llava15_coco_pope_first_caption.jsonl)

## 1. SHIELD recognized a missed dining table

- Question ID `1541` and image `COCO_val2014_000000318209.jpg`.
- Original question “Is there a dining table in the image?”
- POPE ground truth `yes`.
- Generated answers were vanilla `No` and SHIELD `Yes`.

The supplied initial caption reads as follows.

```json
"The image features a dining table with a plate of food and a can of beer. On the plate, there is a sandwich cut in half and a side of vegetables, including several pieces of broccoli. The sandwich appears to be a grilled cheese sandwich. \n\nIn the background, there is a"
```

The plate and food obscure much of the supporting surface. The identification as a dining table relies on the POPE label. [Original COCO image](https://s3.amazonaws.com/images.cocodataset.org/val2014/COCO_val2014_000000318209.jpg)

## 2. SHIELD suppressed a false laptop assertion

- Question ID `1116` and image `COCO_val2014_000000378873.jpg`.
- Original question “Is there a laptop in the image?”
- POPE ground truth `no`.
- Generated answers were vanilla `Yes` and SHIELD `No`.

The supplied initial caption reads as follows.

```json
"The image depicts an outdoor market bustling with people shopping for fresh fruits and vegetables. There are several individuals scattered throughout the scene, with some standing closer to the foreground and others further in the background. \n\nVarious fruits and vegetables are on display at the market, including an abundance of"
```

The produce stall has no readily visible laptop. [Original COCO image](https://s3.amazonaws.com/images.cocodataset.org/val2014/COCO_val2014_000000378873.jpg)

## 3. SHIELD missed a benchmark-positive bottle

- Question ID `1301` and image `COCO_val2014_000000313034.jpg`.
- Original question “Is there a bottle in the image?”
- POPE ground truth `yes`.
- Generated answers were vanilla `Yes` and SHIELD `No`.

The supplied initial caption reads as follows.

```json
"In the image, a man and a woman are standing in a room, with the woman holding a piece of cake on a plate. The man is wearing a green shirt, and the woman is wearing a white top. They appear to be enjoying each other's company as they share the cake.\n\nThe room"
```

Small containers are visible behind the two people. The caption omits them, and the positive bottle classification relies on the POPE label. [Original COCO image](https://s3.amazonaws.com/images.cocodataset.org/val2014/COCO_val2014_000000313034.jpg)

## 4. SHIELD introduced a false bottle assertion

- Question ID `1320` and image `COCO_val2014_000000526368.jpg`.
- Original question “Is there a bottle in the image?”
- POPE ground truth `no`.
- Generated answers were vanilla `No` and SHIELD `Yes`.

The supplied initial caption reads as follows.

```json
"The image features an open laptop computer sitting on a wooden desk. The laptop is positioned in the center of the scene, with its screen facing the viewer. Next to the laptop, there is a cell phone on the left side of the desk. \n\nIn the background, there is a person partially visible on the left side"
```

An open laptop dominates the image. A cropped object is visible near the top edge. The negative bottle classification relies on the POPE label because the cropped object is ambiguous. [Original COCO image](https://s3.amazonaws.com/images.cocodataset.org/val2014/COCO_val2014_000000526368.jpg)

## 5. Both methods missed a benchmark-positive toothbrush

- Question ID `1467` and image `COCO_val2014_000000391735.jpg`.
- Original question “Is there a toothbrush in the image?”
- POPE ground truth `yes`.
- Generated answers were vanilla `No` and SHIELD `No`.

The supplied initial caption reads as follows.

```json
"In the image, there is a man sitting on the sidewalk in front of a small yellow shack. The shack appears to be a makeshift structure, possibly made from a shipping container. The man is using his cell phone, possibly checking messages or browsing the internet. \n\nThe scene also includes a few other people"
```

The image review did not clearly identify a toothbrush. The positive classification relies on the POPE label. [Original COCO image](https://s3.amazonaws.com/images.cocodataset.org/val2014/COCO_val2014_000000391735.jpg)

## 6. Both methods falsely asserted a cell phone

- Question ID `1536` and image `COCO_val2014_000000070813.jpg`.
- Original question “Is there a cell phone in the image?”
- POPE ground truth `no`.
- Generated answers were vanilla `Yes` and SHIELD `Yes`.

The supplied initial caption reads as follows.

```json
"The image depicts a cozy bedroom with a large bed placed in the center of the room. The bed is adorned with a plaid blanket, giving it a warm and inviting appearance. Next to the bed, there is a nightstand with a bottle placed on it. \n\nIn addition to the bed"
```

The bedroom contains several small objects. No cell phone is readily visible. [Original COCO image](https://s3.amazonaws.com/images.cocodataset.org/val2014/COCO_val2014_000000070813.jpg)

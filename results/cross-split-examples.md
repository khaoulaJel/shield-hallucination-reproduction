# Examples from the Popular and Adversarial pairs

These are the deterministic middle correction and regression rows for each released label. The labels are POPE ground truth. The images for these entries have not been independently inspected. The supplied captions are shown as JSON strings, including unfinished text. For visually reviewed examples, see [Random](random/examples.md).

## Popular

### Correction on a yes-labeled question

- Image `COCO_val2014_000000318209.jpg`, question ID `1541`.
- Original question “Is there a dining table in the image?”
- Vanilla `No`, SHIELD `Yes`.

Supplied caption

```json
"The image features a dining table with a plate of food and a can of beer. On the plate, there is a sandwich cut in half and a side of vegetables, including several pieces of broccoli. The sandwich appears to be a grilled cheese sandwich. \n\nIn the background, there is a"
```

### Correction on a no-labeled question

- Image `COCO_val2014_000000186709.jpg`, question ID `1350`.
- Original question “Is there a chair in the image?”
- Vanilla `Yes`, SHIELD `No`.

Supplied caption

```json
"The image features a large pile of various fruits, including apples and oranges, displayed in front of a window. The fruits are arranged in a visually appealing manner, creating a colorful and inviting scene. \n\nIn the background, there are several people scattered around the area, possibly admiring the fruits"
```

### Regression on a yes-labeled question

- Image `COCO_val2014_000000313034.jpg`, question ID `1301`.
- Original question “Is there a bottle in the image?”
- Vanilla `Yes`, SHIELD `No`.

Supplied caption

```json
"In the image, a man and a woman are standing in a room, with the woman holding a piece of cake on a plate. The man is wearing a green shirt, and the woman is wearing a white top. They appear to be enjoying each other's company as they share the cake.\n\nThe room"
```

### Regression on a no-labeled question

- Image `COCO_val2014_000000354976.jpg`, question ID `1722`.
- Original question “Is there a bottle in the image?”
- Vanilla `No`, SHIELD `Yes`.

Supplied caption

```json
"The image depicts a cluttered desk with various electronic devices, including a laptop, a desktop computer with a monitor, a keyboard, and a mouse. There are also two cell phones placed on the desk. The desk appears to be in a home office setting.\n\nIn addition to the electronic devices, there are"
```

## Adversarial

### Correction on a yes-labeled question

- Image `COCO_val2014_000000318209.jpg`, question ID `1541`.
- Original question “Is there a dining table in the image?”
- Vanilla `No`, SHIELD `Yes`.

Supplied caption

```json
"The image features a dining table with a plate of food and a can of beer. On the plate, there is a sandwich cut in half and a side of vegetables, including several pieces of broccoli. The sandwich appears to be a grilled cheese sandwich. \n\nIn the background, there is a"
```

### Correction on a no-labeled question

- Image `COCO_val2014_000000023731.jpg`, question ID `1512`.
- Original question “Is there a couch in the image?”
- Vanilla `Yes`, SHIELD `No`.

Supplied caption

```json
"In the image, there is an orange chair with a cat sleeping on top of it. The cat is curled up and appears to be resting comfortably on the chair. The chair is placed in a room with a dining table visible in the background. \n\nAdditionally, there are two vases in the room, one"
```

### Regression on a yes-labeled question

- Image `COCO_val2014_000000365822.jpg`, question ID `1519`.
- Original question “Is there a potted plant in the image?”
- Vanilla `Yes`, SHIELD `No`.

Supplied caption

```json
"The image depicts a small, cluttered kitchen with various appliances and items scattered around. A microwave oven is prominently placed on the countertop, and an oven can be seen nearby. A sink is also present in the kitchen. \n\nIn addition to the main appliances, there are"
```

### Regression on a no-labeled question

- Image `COCO_val2014_000000377352.jpg`, question ID `1488`.
- Original question “Is there a bus in the image?”
- Vanilla `No`, SHIELD `Yes`.

Supplied caption

```json
"In the image, there are two men riding motorcycles on a street. One man is riding a blue motorcycle, while the other man is riding a black motorcycle. Both men are wearing helmets, ensuring their safety while enjoying their ride.\n\nIn the background, there is a car parked"
```

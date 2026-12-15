# Paired POPE COCO errors — Adversarial

| Outcome | Yes labels (n = 1,500) | No labels (n = 1,500) | All (n = 3,000) |
|---|---:|---:|---:|
| Both correct | 1081 (72.07%) | 1144 (76.27%) | 2225 (74.17%) |
| Correction | 206 (13.73%) | 68 (4.53%) | 274 (9.13%) |
| Regression | 26 (1.73%) | 142 (9.47%) | 168 (5.60%) |
| Both incorrect | 187 (12.47%) | 146 (9.73%) | 333 (11.10%) |

Examples use the middle row in the original question order for each nonempty outcome and label. For even counts, the later middle row is used.

- Both correct, label yes, question 1497 (COCO_val2014_000000554328.jpg). Question "Is there a person in the image?". Vanilla "Yes". SHIELD "Yes".
- Both correct, label no, question 1520 (COCO_val2014_000000365822.jpg). Question "Is there a person in the image?". Vanilla "No". SHIELD "No".
- Correction, label yes, question 1541 (COCO_val2014_000000318209.jpg). Question "Is there a dining table in the image?". Vanilla "No". SHIELD "Yes".
- Correction, label no, question 1512 (COCO_val2014_000000023731.jpg). Question "Is there a couch in the image?". Vanilla "Yes". SHIELD "No".
- Regression, label yes, question 1519 (COCO_val2014_000000365822.jpg). Question "Is there a potted plant in the image?". Vanilla "Yes". SHIELD "No".
- Regression, label no, question 1488 (COCO_val2014_000000377352.jpg). Question "Is there a bus in the image?". Vanilla "No". SHIELD "Yes".
- Both incorrect, label yes, question 1465 (COCO_val2014_000000391735.jpg). Question "Is there a traffic light in the image?". Vanilla "No". SHIELD "No".
- Both incorrect, label no, question 1452 (COCO_val2014_000000039516.jpg). Question "Is there a dining table in the image?". Vanilla "Yes". SHIELD "Yes".

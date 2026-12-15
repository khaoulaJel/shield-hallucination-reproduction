# Paired POPE COCO errors — Popular

| Outcome | Yes labels (n = 1,500) | No labels (n = 1,500) | All (n = 3,000) |
|---|---:|---:|---:|
| Both correct | 1081 (72.07%) | 1295 (86.33%) | 2376 (79.20%) |
| Correction | 206 (13.73%) | 48 (3.20%) | 254 (8.47%) |
| Regression | 25 (1.67%) | 78 (5.20%) | 103 (3.43%) |
| Both incorrect | 188 (12.53%) | 79 (5.27%) | 267 (8.90%) |

Examples use the middle row in the original question order for each nonempty outcome and label. For even counts, the later middle row is used.

- Both correct, label yes, question 1497 (COCO_val2014_000000554328.jpg). Question "Is there a person in the image?". Vanilla "Yes". SHIELD "Yes".
- Both correct, label no, question 1486 (COCO_val2014_000000377352.jpg). Question "Is there a chair in the image?". Vanilla "No". SHIELD "No".
- Correction, label yes, question 1541 (COCO_val2014_000000318209.jpg). Question "Is there a dining table in the image?". Vanilla "No". SHIELD "Yes".
- Correction, label no, question 1350 (COCO_val2014_000000186709.jpg). Question "Is there a chair in the image?". Vanilla "Yes". SHIELD "No".
- Regression, label yes, question 1301 (COCO_val2014_000000313034.jpg). Question "Is there a bottle in the image?". Vanilla "Yes". SHIELD "No".
- Regression, label no, question 1722 (COCO_val2014_000000354976.jpg). Question "Is there a bottle in the image?". Vanilla "No". SHIELD "Yes".
- Both incorrect, label yes, question 1467 (COCO_val2014_000000391735.jpg). Question "Is there a toothbrush in the image?". Vanilla "No". SHIELD "No".
- Both incorrect, label no, question 1416 (COCO_val2014_000000200583.jpg). Question "Is there a chair in the image?". Vanilla "Yes". SHIELD "Yes".

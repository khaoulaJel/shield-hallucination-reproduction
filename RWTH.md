# Run on RWTH CLAIX-2023

Use the Rocky 9 login node to stage the repository and submit Slurm jobs. Put the checkout, cached weights and original images in `$HPCWORK`. The default example uses the personal allocation. Add `-A <project>` only if RWTH assigned an eligible account. [Login-node limits](https://help.itc.rwth-aachen.de/service/rhr4fjjutttf/article/0a23d513f31b4cf1849986aaed475789/) · [Storage](https://help.itc.rwth-aachen.de/en/service/rhr4fjjutttf/article/da307ec2c60940b29bd42ac483fc3ea7/) · [Partitions](https://help.itc.rwth-aachen.de/service/rhr4fjjutttf/article/9108f4a6f43c40a3a168919afd36839d/)

RWTH lists 96 GB of GPU memory per H100 on CLAIX-2023. The paper reports a peak of 18.17 GB for SHIELD on CHAIR with LLaVA-1.5 7B. One H100 is the planned allocation per method. The smoke records the assigned GPU and checks that the released CUDA 11.8 software stack runs both methods. Slurm's `--mem` requests host RAM. [CLAIX-2023 hardware](https://www.itc.rwth-aachen.de/go/id/bgjoql?lidx=1) · [Paper, Table 8](https://arxiv.org/pdf/2510.16596v2#page=10) · [NVIDIA CUDA 11.8](https://docs.nvidia.com/cuda/cuda-features-archive/#cuda-11-8)

From an authenticated RWTH shell:

```bash
hostname
sinfo -h -p c23g -o '%P %a %l %G'
sbatch --test-only -p c23g --gres=gpu:1 -c 4 --mem=32G -t 00:30:00 --wrap=true
```

Transfer the private repository checkout using your authorized GitHub connection or a local archive containing only tracked project files. The provided starter archive can be copied with `scp` and unpacked from the existing authenticated shell:

```bash
mkdir -p "$HPCWORK/shield-reproduction"
cd "$HPCWORK/shield-reproduction"
tar -xzf "$HOME/shield-rwth.tar.gz"
mkdir -p runs/slurm
```

Submit setup on a CPU node to keep network and dependency work off the GPU queue. The setup job needs outbound HTTPS for GitHub, the package indexes, Hugging Face and original COCO imagery. Use the login-side staging path with your center's network guidance if the CPU job cannot reach those hosts. The repository's setup command uses Python 3.10 when available and otherwise the Conda executable exposed by the login shell. [Slurm submission parameters](https://help.itc.rwth-aachen.de/service/rhr4fjjutttf/article/3d20a87835db4569ad9094d91874e2b4/)

```bash
conda_path="$(conda info --base)/bin/conda"
test -x "$conda_path"
setup=$(sbatch --parsable -p c23ms -c 4 --mem=16G -t 02:00:00 \
    -J shield-setup -o 'runs/slurm/%x-%j.log' \
    --wrap="export CONDA_EXE='$conda_path'; bash prepare_pope.sh")
setup=${setup%%;*}
sbatch -p c23g --gres=gpu:1 -c 4 --mem=32G -t 00:30:00 \
    --dependency="afterok:$setup" --kill-on-invalid-dep=yes \
    -J shield-smoke -o 'runs/slurm/%x-%j.log' \
    --wrap='bash run_pope.sh smoke random vanilla && bash run_pope.sh smoke random shield'
```

Use `squeue --me` for queue state, `tail -f runs/slurm/<job-log>` for live execution and `sacct -j <job-id> --format=JobID,JobName,State,Elapsed,ExitCode,MaxRSS` once the job starts or finishes. MaxRSS describes host RAM. GPU memory comes from GPU monitoring or scheduler accounting if available. The smoke should write 12 aligned answers for each method. Verify the logs and estimate the full wall time from measured throughput before requesting longer jobs. [RWTH job management](https://help.itc.rwth-aachen.de/service/rhr4fjjutttf/article/85b21b312bfb48b290043083d2a34b8f/)

If the smoke used an earlier starter archive, extract the current production archive into the same checkout after the smoke finishes. It updates tracked scripts and adds the archive's Git revision for provenance. It leaves the staged upstream source, environment, models, benchmark images and previous run outputs in place. No second setup job is needed.

Submit the two complete Random jobs with `bash run_pope.sh full random vanilla` and `bash run_pope.sh full random shield` as the Slurm payloads, using one H100 per job. Specify wall time using measured smoke throughput and allowance for model loading and per-image variation. Preserve interrupted outputs. Rerun a failed comparison with a new attempt number. A pair is complete only when both evaluations report 3,000 aligned predictions and produce metrics JSON.

Submit both jobs in the same step so Slurm can start either independently. Each uses its own output directory. Use separate elapsed-time estimates for the two methods.

```bash
sbatch -p c23g --gres=gpu:1 -c 4 --mem=32G -t "$VANILLA_TIME" \
    -J pope-random-vanilla -o 'runs/slurm/%x-%j.log' \
    --wrap='bash run_pope.sh full random vanilla'
sbatch -p c23g --gres=gpu:1 -c 4 --mem=32G -t "$SHIELD_TIME" \
    -J pope-random-shield -o 'runs/slurm/%x-%j.log' \
    --wrap='bash run_pope.sh full random shield'
```

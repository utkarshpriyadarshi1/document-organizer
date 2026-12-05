# Kubernetes Pod Deployment — Document Organizer

Deploy Document Organizer into any Kubernetes cluster (Kind, Minikube, EKS, GKE, AKS) using Kustomize.

## 1. Build Container Images

```bash
docker build -f deployments/docker/Dockerfile.backend -t document-organizer-backend:1.0.24 .
docker build -f deployments/docker/Dockerfile.frontend -t document-organizer-frontend:1.0.24 .
```

## 2. Apply Manifests

```bash
kubectl apply -k deployments/kubernetes/
```

## 3. Verify Pods & Probes

```bash
kubectl get pods -n document-organizer
kubectl port-forward -n document-organizer svc/frontend 3000:80
kubectl port-forward -n document-organizer svc/backend 8080:8080
```

## Notes on Scaling
- Default `backend-deployment.yaml` uses `replicas: 1` with `Recreate` strategy for single-writer SQLite safety on `ReadWriteOnce` PVC.
- For multi-replica horizontal scaling (`Pro` / `Max` tiers), switch `SPRING_DATASOURCE_URL` to PostgreSQL and mount `ReadWriteMany` (RWX) storage (EFS/NFS).

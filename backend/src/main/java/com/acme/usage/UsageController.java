package com.acme.usage;

import org.springframework.web.bind.annotation.*;
import java.time.*;
import java.util.*;
import java.util.stream.*;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/v1")
class UsageController {
 private final List<UsageRecord> data;

 UsageController(List<UsageRecord> data) {
  this.data = data;
 }

 @GetMapping("/usage")
 List<UsageRecord> usage(
         @RequestParam(required = false) String service,
         @RequestParam(required = false) LocalDate from,
         @RequestParam(required = false) LocalDate to,
         @RequestParam(required = false) String q) {
  return data.stream()
          .filter(r -> service == null || service.isBlank() || r.service().equals(service))
          .filter(r -> from == null || !r.date().isBefore(from))
          .filter(r -> to == null || !r.date().isAfter(to))
          .filter(r -> q == null || q.isBlank()
                  || r.service().contains(q.toLowerCase())
                  || r.region().contains(q.toLowerCase()))
          .toList();
 }

 @GetMapping("/summary")
 Map<String, Object> summary() {
  long req = data.stream().mapToLong(UsageRecord::requests).sum();
  long err = data.stream().mapToLong(UsageRecord::errors).sum();
  double cost = data.stream().mapToDouble(UsageRecord::cost_usd).sum();
  var by = data.stream().collect(Collectors.groupingBy(UsageRecord::service, TreeMap::new, Collectors.toList()));
  var health = by.entrySet().stream().map(e -> {
   var rows = e.getValue();
   long a = rows.stream().mapToLong(UsageRecord::requests).sum();
   long b = rows.stream().mapToLong(UsageRecord::errors).sum();
   return Map.of(
           "service", e.getKey(),
           "requests", a,
           "errors", b,
           "errorRate", a == 0 ? 0 : (double) b / a,
           "avgP95Ms", rows.stream().map(UsageRecord::p95_ms).filter(Objects::nonNull).mapToInt(Integer::intValue).average().orElse(0));
  }).toList();
  var dates = data.stream().map(UsageRecord::date).distinct().sorted().toList();
  LocalDate cut = dates.get(Math.max(0, dates.size() - 7));
  var worsening = by.entrySet().stream().map(e -> {
           var recent = e.getValue().stream().filter(r -> !r.date().isBefore(cut)).toList();
           var prior = e.getValue().stream().filter(r -> r.date().isBefore(cut)).toList();
           double rr = rate(recent);
           double pr = rate(prior);
           double rp = p95(recent);
           double pp = p95(prior);
           return Map.of(
                   "service", e.getKey(),
                   "score", (pr == 0 ? 0 : rr / pr) + (pp == 0 ? 0 : rp / pp),
                   "errorRateChange", rr - pr,
                   "p95Change", rp - pp);
          }).max(Comparator.comparingDouble(m -> (double) m.get("score")))
          .orElse(Map.of("service", "none", "score", 0));
  return Map.of(
          "totalRequests", req,
          "totalErrors", err,
          "errorRate", req == 0 ? 0 : (double) err / req,
          "totalCostUsd", cost,
          "services", health,
          "degradingService", worsening);
 }

 double rate(List<UsageRecord> a) {
  long r = a.stream().mapToLong(UsageRecord::requests).sum();
  return r == 0 ? 0 : (double) a.stream().mapToLong(UsageRecord::errors).sum() / r;
 }

 double p95(List<UsageRecord> a) {
  return a.stream().map(UsageRecord::p95_ms).filter(Objects::nonNull).mapToInt(Integer::intValue).average().orElse(0);
 }
}

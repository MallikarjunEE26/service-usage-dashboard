package com.acme.usage;
import java.time.LocalDate;import java.util.*;
public record UsageRecord(LocalDate date,String service,String region,long requests,long errors,Integer p95_ms,double cost_usd,List<String> qualityFlags) { }
